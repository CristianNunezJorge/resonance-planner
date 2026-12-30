package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.Loadout.Fighter;
import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.SkillDamage.MoveIncrease;
import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import org.springframework.stereotype.Component;

/**
 * The damage of the moves of a character (D156), with the formula of the game and no database: multiplier x stat x DEF
 * and resistance of the enemy x bonuses x amplifications x critical hit.
 */
@Component
public class DamageCalculator {

    private static final MathContext PRECISION = MathContext.DECIMAL64;
    private static final BigDecimal PERCENT = BigDecimal.valueOf(100);
    // The DEF of an enemy is 8 x level + 792, and half of the damage passes when it is worth 8 x level + 800 of ours
    private static final int DEF_PER_LEVEL = 8;
    private static final int ENEMY_BASE_DEF = 792;
    private static final int ATTACKER_BASE = 800;
    // From here a resistance is worth less and less
    private static final BigDecimal HIGH_RESISTANCE = new BigDecimal("0.8");
    private static final String ECHO_MOVE = "echo-";

    private final SkillDamage rules;

    public DamageCalculator(SkillDamage rules) {
        this.rules = rules;
    }

    /**
     * Who attacks.
     *
     * @param skillLevels of the main skills; a missing one counts at its first level
     * @param inherentSkills the positions of the unlocked ones
     * @param echoMoves the attacks of its main echo
     */
    public record Attacker(String characterId, Element element, int level, Map<SkillType, Integer> skillLevels,
            Set<Integer> inherentSkills, int chainNodes, List<Move> echoMoves) {}

    /** The enemy: its resistance to the element is in percent, below zero when something has lowered it. */
    public record Enemy(int level, int resistance) {}

    /** What every move does with the effects that are on, first the ones of the character and then of its echo. */
    public List<MoveDamage> damageOf(Attacker attacker, Fighter fighter, Enemy enemy) {
        List<MoveDamage> damage = new ArrayList<>();
        for (Move move : rules.movesOf(attacker.characterId())) {
            damage.add(damageOf(String.valueOf(damage.size() + 1), move, attacker, fighter, enemy));
        }
        for (int index = 0; index < attacker.echoMoves().size(); index++) {
            damage.add(damageOf(ECHO_MOVE + (index + 1), attacker.echoMoves().get(index), attacker, fighter, enemy));
        }
        return damage;
    }

    private static MoveDamage damageOf(String id, Move move, Attacker attacker, Fighter fighter, Enemy enemy) {
        Integer level = move.hasLevels() ? attacker.skillLevels().getOrDefault(move.skill(), 1) : null;
        MoveMultiplier multiplier = move.multiplierAt(level == null ? 1 : level);
        Element element = Objects.requireNonNullElse(move.element(), attacker.element());
        List<MoveIncrease> increases = move.increases().stream().filter(item -> isActive(item, attacker)).toList();
        BuildStats stats = fighter.stats();
        if (move.kind() == MoveKind.DAMAGE) {
            Hit hit = Hit.of(move, element, fighter);
            BigDecimal amount = base(move, multiplier, increases, hit.sumOf(ModifierKind.MULTIPLIER), stats)
                    .multiply(plusPercent(damageBonus(hit, attacker, fighter)))
                    .multiply(plusPercent(hit.sumOf(ModifierKind.AMPLIFICATION)))
                    .multiply(defenseMultiplier(attacker.level(), enemy, hit.sumOf(ModifierKind.DEF_IGNORE)))
                    .multiply(resistanceMultiplier(enemy, hit.sumOf(ModifierKind.RES_REDUCTION)));
            BigDecimal critDmg = stats.critDmg().add(hit.sumOf(ModifierKind.CRIT_DMG)).divide(PERCENT);
            BigDecimal critRate = stats.critRate().add(hit.sumOf(ModifierKind.CRIT_RATE)).min(PERCENT)
                    .divide(PERCENT);
            BigDecimal average = amount.multiply(
                    BigDecimal.ONE.add(critRate.multiply(critDmg.subtract(BigDecimal.ONE))));
            return new MoveDamage(id, move, element, hit.attack(), level, multiplier, increases, shown(amount),
                    shown(amount.multiply(critDmg)), shown(average), average);
        }
        BigDecimal amount = switch (move.kind()) {
            case HEALING -> base(move, multiplier, increases, BigDecimal.ZERO, stats)
                    .multiply(plusPercent(stats.valueOf(Stat.HEALING_BONUS)));
            case SHIELD -> base(move, multiplier, increases, BigDecimal.ZERO, stats);
            default -> null;
        };
        return new MoveDamage(id, move, element, null, level, multiplier, increases, shown(amount), null, null, null);
    }

    /** A move that hits, with the effects that change it. */
    private record Hit(Move move, Element element, AttackType attack, List<DamageModifier> modifiers) {

        // The type comes first: the other effects look at the one that the move has become
        static Hit of(Move move, Element element, Fighter fighter) {
            AttackType attack = fighter.modifiers().stream()
                    .filter(modifier -> modifier.kind() == ModifierKind.COUNTS_AS)
                    .filter(modifier -> modifier.changes(move, element, move.attack()))
                    .map(modifier -> modifier.scope().attack())
                    .findFirst().orElse(move.attack());
            return new Hit(move, element, attack, fighter.modifiers().stream()
                    .filter(modifier -> modifier.kind() != ModifierKind.COUNTS_AS)
                    .filter(modifier -> modifier.changes(move, element, attack))
                    .toList());
        }

        BigDecimal sumOf(ModifierKind kind) {
            return modifiers.stream().filter(modifier -> modifier.kind() == kind)
                    .map(DamageModifier::value)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private static boolean isActive(MoveIncrease increase, Attacker attacker) {
        return increase.chainNode() == null
                ? attacker.inherentSkills().contains(increase.inherentSkill())
                : increase.chainNode() <= attacker.chainNodes();
    }

    // The increases change only the part that depends on the stat, and add up with the ones of the effects
    private static BigDecimal base(Move move, MoveMultiplier multiplier, List<MoveIncrease> increases,
            BigDecimal ofEffects, BuildStats stats) {
        BigDecimal percent = multiplier.percent().add(sumOf(increases, MoveIncrease::points))
                .multiply(plusPercent(sumOf(increases, MoveIncrease::percent).add(ofEffects)));
        return multiplier.points().add(stats.valueOf(move.stat()).multiply(percent).divide(PERCENT));
    }

    private static BigDecimal sumOf(List<MoveIncrease> increases, Function<MoveIncrease, BigDecimal> value) {
        return increases.stream().map(value).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // The bonuses of the element, of the type, of the coordinated attacks and of the single moves add up
    private static BigDecimal damageBonus(Hit hit, Attacker attacker, Fighter fighter) {
        BuildStats stats = fighter.stats();
        // The one for every element is already in the bonus of the character's own
        BigDecimal ofEveryElement =
                hit.element() == attacker.element() ? BigDecimal.ZERO : fighter.allElementsBonus();
        BigDecimal ofType = hit.attack().damageBonus().map(stats::valueOf).orElse(BigDecimal.ZERO);
        BigDecimal ofCoordinated =
                hit.move().coordinated() ? stats.valueOf(Stat.COORDINATED_ATTACK_DMG) : BigDecimal.ZERO;
        return stats.valueOf(hit.element().damageBonus()).add(ofEveryElement).add(ofType).add(ofCoordinated)
                .add(hit.sumOf(ModifierKind.DAMAGE_BONUS));
    }

    private static BigDecimal defenseMultiplier(int attackerLevel, Enemy enemy, BigDecimal ignored) {
        BigDecimal attacker = BigDecimal.valueOf(ATTACKER_BASE + (long) DEF_PER_LEVEL * attackerLevel);
        BigDecimal defense = BigDecimal.valueOf(ENEMY_BASE_DEF + (long) DEF_PER_LEVEL * enemy.level())
                .multiply(PERCENT.subtract(ignored.min(PERCENT))).divide(PERCENT);
        return attacker.divide(attacker.add(defense), PRECISION);
    }

    private static BigDecimal resistanceMultiplier(Enemy enemy, BigDecimal reduction) {
        BigDecimal resistance = BigDecimal.valueOf(enemy.resistance()).subtract(reduction).divide(PERCENT);
        if (resistance.signum() < 0) {
            return BigDecimal.ONE.subtract(resistance.divide(BigDecimal.TWO));
        }
        if (resistance.compareTo(HIGH_RESISTANCE) < 0) {
            return BigDecimal.ONE.subtract(resistance);
        }
        return BigDecimal.ONE.divide(BigDecimal.ONE.add(resistance.multiply(BigDecimal.valueOf(5))), PRECISION);
    }

    private static BigDecimal plusPercent(BigDecimal percent) {
        return PERCENT.add(percent).divide(PERCENT);
    }

    // Without decimals, like in the game
    private static Integer shown(BigDecimal value) {
        return value == null ? null : value.setScale(0, RoundingMode.DOWN).intValue();
    }
}
