package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffects.Modifier;
import java.math.BigDecimal;
import java.util.List;

/**
 * An effect that a character can have on with what it wears and unlocked (D156).
 *
 * @param id says what gives it, so a rotation written for another weapon does not switch on something else
 * @param name of what gives it
 * @param number the pieces of a set or the position of a node, null for the others
 * @param isAlwaysOn true when there is nothing to switch on
 */
public record AvailableEffect(String id, BonusSource source, String name, Integer number, String text,
        EffectTarget target, int maxStacks, boolean isAlwaysOn, List<ModifierValue> modifiers) {

    /** A number of the effect, already of the right refinement or rarity; null when the modifier has none. */
    public record ModifierValue(Modifier modifier, BigDecimal value) {}

    /** The effect with how many times it counts. */
    public record ActiveEffect(AvailableEffect effect, int stacks) {}

    public ActiveEffect withStacks(int stacks) {
        return new ActiveEffect(this, Math.clamp(stacks, 1, maxStacks));
    }
}
