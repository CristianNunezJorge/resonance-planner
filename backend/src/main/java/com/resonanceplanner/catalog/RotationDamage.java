package com.resonanceplanner.catalog;

import java.math.BigDecimal;
import java.util.List;

/**
 * How much damage a rotation does (D156), always the average between the normal and the critical hits.
 *
 * @param perSecond null without the seconds of the rotation
 * @param moves every move once, with all the times it is done in the rotation
 */
public record RotationDamage(long total, Long perSecond, List<PhaseDamage> phases, List<MoveShare> moves) {

    /**
     * What a phase does.
     *
     * @param stats the ones of the character with the effects of this phase
     */
    public record PhaseDamage(long total, BuildStats stats, List<PhaseMove> moves) {}

    /** A move of a phase: its average is the one with the effects of the phase. */
    public record PhaseMove(String moveId, int times, long average, long total) {}

    /** How much of the damage of the rotation comes from a move, in percent. */
    public record MoveShare(String moveId, int times, long total, BigDecimal share) {}
}
