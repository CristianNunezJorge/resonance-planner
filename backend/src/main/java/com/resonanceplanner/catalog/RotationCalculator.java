package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.AvailableEffect.ActiveEffect;
import com.resonanceplanner.catalog.DamageCalculator.Attacker;
import com.resonanceplanner.catalog.DamageCalculator.Enemy;
import com.resonanceplanner.catalog.Loadout.Fighter;
import com.resonanceplanner.catalog.Rotation.Phase;
import com.resonanceplanner.catalog.Rotation.RepeatedMove;
import com.resonanceplanner.catalog.RotationDamage.MoveShare;
import com.resonanceplanner.catalog.RotationDamage.PhaseDamage;
import com.resonanceplanner.catalog.RotationDamage.PhaseMove;
import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Adds up the damage of a rotation (D156), phase by phase, because each one has its own effects on. */
@Component
public class RotationCalculator {

    private static final BigDecimal PERCENT = BigDecimal.valueOf(100);

    private final DamageCalculator damageCalculator;

    public RotationCalculator(DamageCalculator damageCalculator) {
        this.damageCalculator = damageCalculator;
    }

    /** Who does the rotation, with the effects that it can have on. */
    public record Performer(Attacker attacker, Loadout loadout, List<AvailableEffect> effects) {

        /** Its stats with nothing switched on: only what has no condition. */
        public Fighter withoutConditions() {
            return loadout.with(alwaysOn(), List.of(), List.of());
        }

        List<ActiveEffect> alwaysOn() {
            return effects.stream().filter(AvailableEffect::isAlwaysOn).map(effect -> effect.withStacks(1)).toList();
        }
    }

    /** Every move that deals damage, done once: what a rotation without moves is worth. */
    public static List<RepeatedMove> everyMoveOnce(List<MoveDamage> damage) {
        return damage.stream()
                .filter(move -> move.exactAverage() != null)
                .map(move -> new RepeatedMove(move.id(), 1))
                .toList();
    }

    /**
     * The damage of a rotation. The moves and the effects that the character does not have do not count: they can come
     * from a weapon or an echo that it wore before.
     */
    public RotationDamage damageOf(Rotation rotation, Performer performer, Enemy enemy) {
        Map<String, MoveTotal> totals = new LinkedHashMap<>();
        List<PhaseDamage> phases = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        BuildStats withoutConditions = performer.withoutConditions().stats();
        for (Phase phase : rotation.phases()) {
            Fighter fighter = fighterOf(phase, performer, withoutConditions);
            Map<String, MoveDamage> damage = damageCalculator.damageOf(performer.attacker(), fighter, enemy).stream()
                    .filter(move -> move.exactAverage() != null)
                    .collect(Collectors.toMap(MoveDamage::id, Function.identity()));
            BigDecimal ofPhase = BigDecimal.ZERO;
            List<PhaseMove> moves = new ArrayList<>();
            for (RepeatedMove repeated : phase.moves()) {
                MoveDamage move = damage.get(repeated.moveId());
                if (move == null) {
                    continue;
                }
                BigDecimal ofMove = move.exactAverage().multiply(BigDecimal.valueOf(repeated.times()));
                ofPhase = ofPhase.add(ofMove);
                moves.add(new PhaseMove(move.id(), repeated.times(), shown(move.exactAverage()), shown(ofMove)));
                totals.merge(move.id(), new MoveTotal(repeated.times(), ofMove), MoveTotal::plus);
            }
            phases.add(new PhaseDamage(shown(ofPhase), fighter.stats(), moves));
            total = total.add(ofPhase);
        }
        Long perSecond = rotation.seconds() == null ? null : shown(
                total.divide(BigDecimal.valueOf(rotation.seconds()), MathContext.DECIMAL64));
        return new RotationDamage(shown(total), perSecond, phases, sharesOf(totals, total));
    }

    private record MoveTotal(int times, BigDecimal damage) {

        MoveTotal plus(MoveTotal other) {
            return new MoveTotal(times + other.times, damage.add(other.damage));
        }
    }

    private static Fighter fighterOf(Phase phase, Performer performer, BuildStats withoutConditions) {
        List<ActiveEffect> active = new ArrayList<>(performer.alwaysOn());
        performer.effects().stream()
                .filter(effect -> !effect.isAlwaysOn() && phase.stacksByEffect().containsKey(effect.id()))
                .map(effect -> effect.withStacks(phase.stacksByEffect().get(effect.id())))
                .forEach(active::add);
        return performer.loadout().with(strongestOfEachGroup(active, withoutConditions), phase.writtenModifiers(),
                phase.writtenStats());
    }

    // Only the strongest of the effects of a group counts, whoever gives them
    private static List<ActiveEffect> strongestOfEachGroup(List<ActiveEffect> active, BuildStats stats) {
        Map<String, ActiveEffect> strongest = new LinkedHashMap<>();
        active.forEach(effect -> strongest.merge(effect.effect().group(), effect, (first, second) ->
                second.strengthWith(stats).compareTo(first.strengthWith(stats)) > 0 ? second : first));
        return List.copyOf(strongest.values());
    }

    private static List<MoveShare> sharesOf(Map<String, MoveTotal> totals, BigDecimal total) {
        return totals.entrySet().stream()
                .map(move -> new MoveShare(move.getKey(), move.getValue().times(), shown(move.getValue().damage()),
                        total.signum() == 0 ? BigDecimal.ZERO
                                : move.getValue().damage().multiply(PERCENT).divide(total, 1, RoundingMode.HALF_UP)))
                .toList();
    }

    // Without decimals, like in the game
    private static long shown(BigDecimal value) {
        return value.setScale(0, RoundingMode.DOWN).longValue();
    }
}
