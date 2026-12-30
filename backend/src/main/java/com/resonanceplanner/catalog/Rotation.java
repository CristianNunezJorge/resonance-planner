package com.resonanceplanner.catalog;

import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

/**
 * The moves of a character in the order they are done (D156), in phases: each one has its own effects on.
 *
 * @param seconds how long it lasts, null when nobody wrote it
 */
public record Rotation(List<Phase> phases, Integer seconds) {

    /** One phase with nothing in it, for who did not write a rotation. */
    public static final Rotation EMPTY =
            new Rotation(List.of(new Phase(List.of(), Map.of(), List.of(), List.of())), null);

    /** The same rotation; without any move, its first phase does these ones. */
    public Rotation orWith(List<RepeatedMove> moves) {
        if (phases.stream().anyMatch(phase -> !phase.moves().isEmpty())) {
            return this;
        }
        return new Rotation(Stream.concat(Stream.of(phases.getFirst().with(moves)), phases.stream().skip(1)).toList(),
                seconds);
    }

    /**
     * A part of the rotation where nothing switches on or off.
     *
     * @param stacksByEffect how many times each effect counts, by its id
     * @param writtenStats the bonuses to the stats that the user wrote
     * @param writtenModifiers the ones that change the damage, also written by the user
     */
    public record Phase(List<RepeatedMove> moves, Map<String, Integer> stacksByEffect, List<StatBonus> writtenStats,
            List<DamageModifier> writtenModifiers) {

        Phase with(List<RepeatedMove> others) {
            return new Phase(others, stacksByEffect, writtenStats, writtenModifiers);
        }
    }

    public record RepeatedMove(String moveId, int times) {}
}
