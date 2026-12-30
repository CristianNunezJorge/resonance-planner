package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffects.Effect;
import com.resonanceplanner.catalog.ConditionalEffects.Modifier;
import com.resonanceplanner.catalog.ConditionalEffects.Scaling;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

/**
 * An effect that a character can have on with what it wears and unlocked, or because a companion gives it (D156).
 *
 * @param id says what gives it, so a rotation written for another weapon does not switch on something else
 * @param name of what gives it
 * @param number the pieces of a set or the position of a node, null for the others
 * @param rule what the file says about it
 * @param group the same for the effects that do not add up: only the strongest one counts
 * @param giverId the companion that gives it, null when it is of the character itself
 */
public record AvailableEffect(String id, BonusSource source, String name, Integer number, String text, int maxStacks,
        List<ModifierValue> modifiers, Effect rule, String group, String giverId) {

    /** A number of the effect, already of the right refinement or rarity; null when the modifier has none. */
    public record ModifierValue(Modifier modifier, BigDecimal value) {

        /**
         * The value of one stack when these are the stats of who has the effect. Only the whole steps count, as the
         * text of the game says: "for every 1% over 150%".
         */
        BigDecimal valueWith(BuildStats stats) {
            Scaling scaling = modifier.scaling();
            if (scaling == null) {
                return value;
            }
            BigDecimal over = stats.valueOf(scaling.stat()).subtract(scaling.above()).max(BigDecimal.ZERO);
            BigDecimal steps = over.divide(scaling.step(), 0, RoundingMode.DOWN);
            return value.multiply(steps).min(scaling.max());
        }

        ModifierValue fixedWith(BuildStats stats) {
            return modifier.scaling() == null ? this
                    : new ModifierValue(modifier.withoutScaling(), valueWith(stats));
        }
    }

    /** The effect with how many times it counts. */
    public record ActiveEffect(AvailableEffect effect, int stacks) {

        /** Only to compare two effects of the same group, that change the same things. */
        BigDecimal strengthWith(BuildStats stats) {
            return effect.modifiers().stream()
                    .filter(item -> item.value() != null)
                    .map(item -> item.valueWith(stats).multiply(BigDecimal.valueOf(stacks)))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    public EffectTarget target() {
        return rule.target();
    }

    /** True when there is nothing to switch on. */
    public boolean isAlwaysOn() {
        return rule.always();
    }

    public ActiveEffect withStacks(int stacks) {
        return new ActiveEffect(this, Math.clamp(stacks, 1, maxStacks));
    }

    /**
     * The effect in a team, where some of them need the right companions: empty when someone is missing.
     *
     * @param others the elements of everyone else, beside who gives it
     */
    public Optional<AvailableEffect> inTeamWith(List<Element> others) {
        int stacks = rule.needs() == null ? maxStacks : rule.needs().stacksWith(others, maxStacks);
        return stacks == 0 ? Optional.empty()
                : Optional.of(new AvailableEffect(id, source, name, number, text, stacks, modifiers, rule, group,
                        giverId));
    }

    /**
     * The effect as a companion gets it: what grows with a stat reads the one of who gives it, so here it becomes a
     * fixed value.
     */
    public AvailableEffect givenBy(String characterId, BuildStats stats) {
        return new AvailableEffect(characterId + "." + id, source, name, number, text, maxStacks,
                modifiers.stream().map(item -> item.fixedWith(stats)).toList(), rule, group, characterId);
    }
}
