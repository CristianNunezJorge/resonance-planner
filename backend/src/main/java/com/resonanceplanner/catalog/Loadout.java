package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.AvailableEffect.ActiveEffect;
import com.resonanceplanner.catalog.AvailableEffect.ModifierValue;
import com.resonanceplanner.catalog.ConditionalEffects.Scaling;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

/**
 * A character with what it wears and unlocked, ready to get the effects of a fight (D156). It never changes: every
 * group of effects gives new stats.
 *
 * @param gains the bonuses that are always on
 * @param allElementsBonus the part of them that is worth for every element, in percent
 */
public record Loadout(BaseStats base, CharacterPercents percents, int weaponAtk, List<StatBonus> gains,
        Element element, BigDecimal allElementsBonus) {

    /**
     * What the character is worth with some effects on.
     *
     * @param allElementsBonus the part of its bonuses that is worth for every element, in percent
     */
    public record Fighter(BuildStats stats, BigDecimal allElementsBonus, List<DamageModifier> modifiers) {}

    /**
     * Turns some effects on. The ones that grow with a stat read it after all the others: the order between
     * them does not matter, because no character has one that grows with a stat given by another one.
     */
    public Fighter with(List<ActiveEffect> effects, List<DamageModifier> written, List<StatBonus> writtenStats) {
        List<StatBonus> direct = new ArrayList<>(writtenStats);
        valuesOf(effects).filter(item -> item.isStat() && item.scaling() == null)
                .forEach(item -> direct.add(item.toBonus(null)));
        BuildStats before = statsWith(direct);
        List<StatBonus> all = new ArrayList<>(direct);
        valuesOf(effects).filter(item -> item.isStat() && item.scaling() != null)
                .map(item -> item.toBonus(before))
                .filter(bonus -> bonus.value().signum() > 0)
                .forEach(all::add);
        BuildStats stats = statsWith(all);
        List<DamageModifier> modifiers = Stream.concat(written.stream(),
                valuesOf(effects).filter(item -> !item.isStat()).map(item -> item.toModifier(stats))).toList();
        return new Fighter(stats, allElementsBonus.add(allElementsOf(all)), modifiers);
    }

    /** The stats that an effect gives when these are the ones of the character. */
    public static List<StatBonus> bonusesOf(ActiveEffect effect, BuildStats stats) {
        return valuesOf(List.of(effect)).filter(StackedValue::isStat)
                .map(item -> item.toBonus(stats))
                .filter(bonus -> bonus.value().signum() > 0)
                .toList();
    }

    private BuildStats statsWith(List<StatBonus> extra) {
        return BuildStats.of(base, percents, weaponAtk,
                Stream.concat(gains.stream(), extra.stream()).map(this::ofElement).toList());
    }

    // "All-Attribute" is worth the element of the character; the few moves of another one are in DamageCalculator
    private StatBonus ofElement(StatBonus bonus) {
        return bonus.stat() == Stat.ALL_ELEMENTS_DMG ? new StatBonus(element.damageBonus(), bonus.value()) : bonus;
    }

    private static BigDecimal allElementsOf(List<StatBonus> bonuses) {
        return bonuses.stream()
                .filter(bonus -> bonus.stat() == Stat.ALL_ELEMENTS_DMG)
                .map(StatBonus::value)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static Stream<StackedValue> valuesOf(List<ActiveEffect> effects) {
        return effects.stream().flatMap(active -> active.effect().modifiers().stream()
                .map(value -> new StackedValue(value, BigDecimal.valueOf(active.stacks()))));
    }

    private record StackedValue(ModifierValue item, BigDecimal stacks) {

        boolean isStat() {
            return item.modifier().kind() == ModifierKind.STAT;
        }

        Scaling scaling() {
            return item.modifier().scaling();
        }

        StatBonus toBonus(BuildStats stats) {
            return new StatBonus(item.modifier().stat(), total(stats));
        }

        DamageModifier toModifier(BuildStats stats) {
            return new DamageModifier(item.modifier().kind(), item.modifier(),
                    item.value() == null ? null : total(stats));
        }

        private BigDecimal total(BuildStats stats) {
            return (scaling() == null ? item.value() : scaled(stats)).multiply(stacks);
        }

        // Only the whole steps count, as the text of the game says: "for every 1% over 150%"
        private BigDecimal scaled(BuildStats stats) {
            BigDecimal over = stats.valueOf(scaling().stat()).subtract(scaling().above()).max(BigDecimal.ZERO);
            BigDecimal steps = over.divide(scaling().step(), 0, RoundingMode.DOWN);
            return item.value().multiply(steps).min(scaling().max());
        }
    }
}
