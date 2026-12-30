package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.SkillDamage.MoveIncrease;
import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import org.springframework.stereotype.Component;

/**
 * The damage of the moves of a character (D156), with the formula of the game and no database: multiplier x stat x DEF
 * and resistance of the enemy x bonuses x critical hit. What depends on the fight, like an amplification, is not here.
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

    private final SkillDamage rules;

    public DamageCalculator(SkillDamage rules) {
        this.rules = rules;
    }

    /**
     * Who attacks.
     *
     * @param allElementsBonus the part of its bonuses that is worth for every element, in percent
     * @param skillLevels of the main skills; a missing one counts at its first level
     * @param inherentSkills the positions of the unlocked ones
     */
    public record Attacker(String characterId, Element element, int level, BuildStats stats,
            BigDecimal allElementsBonus, Map<SkillType, Integer> skillLevels, Set<Integer> inherentSkills,
            int chainNodes) {}

    /** The enemy: its resistance to the element is in percent, below zero when something has lowered it. */
    public record Enemy(int level, int resistance) {}

    public List<MoveDamage> damageOf(Attacker attacker, Enemy enemy) {
        BigDecimal passing = defenseMultiplier(attacker.level(), enemy.level())
                .multiply(resistanceMultiplier(enemy.resistance()));
        return rules.movesOf(attacker.characterId()).stream()
                .map(move -> damageOf(move, attacker, passing))
                .toList();
    }

    private static MoveDamage damageOf(Move move, Attacker attacker, BigDecimal passing) {
        Integer level = move.hasLevels() ? attacker.skillLevels().getOrDefault(move.skill(), 1) : null;
        MoveMultiplier multiplier = move.multiplierAt(level == null ? 1 : level);
        Element element = Objects.requireNonNullElse(move.element(), attacker.element());
        List<MoveIncrease> increases = move.increases().stream().filter(item -> isActive(item, attacker)).toList();
        BigDecimal amount = switch (move.kind()) {
            case DAMAGE -> base(move, multiplier, increases, attacker.stats()).multiply(passing)
                    .multiply(plusPercent(damageBonus(move, element, attacker)));
            case HEALING -> base(move, multiplier, increases, attacker.stats())
                    .multiply(plusPercent(bonus(attacker, Stat.HEALING_BONUS)));
            case SHIELD -> base(move, multiplier, increases, attacker.stats());
            case NOT_COUNTED -> null;
        };
        if (move.kind() != MoveKind.DAMAGE) {
            return new MoveDamage(move, element, level, multiplier, increases, shown(amount), null, null);
        }
        BigDecimal critDmg = attacker.stats().critDmg().divide(PERCENT);
        BigDecimal critRate = attacker.stats().critRate().min(PERCENT).divide(PERCENT);
        BigDecimal average = BigDecimal.ONE.add(critRate.multiply(critDmg.subtract(BigDecimal.ONE)));
        return new MoveDamage(move, element, level, multiplier, increases, shown(amount),
                shown(amount.multiply(critDmg)), shown(amount.multiply(average)));
    }

    private static boolean isActive(MoveIncrease increase, Attacker attacker) {
        return increase.chainNode() == null
                ? attacker.inherentSkills().contains(increase.inherentSkill())
                : increase.chainNode() <= attacker.chainNodes();
    }

    // The increases change only the part that depends on the stat
    private static BigDecimal base(Move move, MoveMultiplier multiplier, List<MoveIncrease> increases,
            BuildStats stats) {
        BigDecimal percent = multiplier.percent().add(sumOf(increases, MoveIncrease::points))
                .multiply(plusPercent(sumOf(increases, MoveIncrease::percent)));
        int stat = switch (move.stat()) {
            case HP -> stats.hp();
            case ATK -> stats.atk();
            case DEF -> stats.def();
            default -> throw new IllegalStateException("Not a stat of a move: " + move.stat());
        };
        return multiplier.points().add(BigDecimal.valueOf(stat).multiply(percent).divide(PERCENT));
    }

    private static BigDecimal sumOf(List<MoveIncrease> increases, Function<MoveIncrease, BigDecimal> value) {
        return increases.stream().map(value).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // The bonuses of the element, of the type and of the coordinated attacks add up
    private static BigDecimal damageBonus(Move move, Element element, Attacker attacker) {
        BigDecimal ofElement = bonus(attacker, element.damageBonus());
        // The one for every element is already in the bonus of the character's own
        BigDecimal ofEveryElement = element == attacker.element() ? BigDecimal.ZERO : attacker.allElementsBonus();
        BigDecimal ofType = move.attack().damageBonus().map(stat -> bonus(attacker, stat)).orElse(BigDecimal.ZERO);
        BigDecimal ofCoordinated =
                move.coordinated() ? bonus(attacker, Stat.COORDINATED_ATTACK_DMG) : BigDecimal.ZERO;
        return ofElement.add(ofEveryElement).add(ofType).add(ofCoordinated);
    }

    private static BigDecimal bonus(Attacker attacker, Stat stat) {
        return attacker.stats().bonuses().getOrDefault(stat, BigDecimal.ZERO);
    }

    private static BigDecimal defenseMultiplier(int attackerLevel, int enemyLevel) {
        BigDecimal attacker = BigDecimal.valueOf(ATTACKER_BASE + (long) DEF_PER_LEVEL * attackerLevel);
        BigDecimal defense = BigDecimal.valueOf(ENEMY_BASE_DEF + (long) DEF_PER_LEVEL * enemyLevel);
        return attacker.divide(attacker.add(defense), PRECISION);
    }

    private static BigDecimal resistanceMultiplier(int percent) {
        BigDecimal resistance = BigDecimal.valueOf(percent).divide(PERCENT);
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
