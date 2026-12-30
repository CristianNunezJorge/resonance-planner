package com.resonanceplanner.catalog;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.EnumMap;
import java.util.Map;

/**
 * The stats of a character with what it wears (D156). The ATK of the weapon adds to the one of the character; the
 * percentages of HP, ATK and DEF multiply that total, and the points of the echoes are added at the end.
 *
 * @param bonuses healing and damage bonuses in percent, only the ones that the character has
 */
public record BuildStats(int hp, int atk, int def, BigDecimal critRate, BigDecimal critDmg, BigDecimal energyRegen,
        Map<Stat, BigDecimal> bonuses) {

    private static final BigDecimal PERCENT = BigDecimal.valueOf(100);

    public static BuildStats of(BaseStats character, CharacterPercents percents, int weaponAtk,
            Collection<StatBonus> gains) {
        Map<Stat, BigDecimal> totals = new EnumMap<>(Stat.class);
        gains.forEach(gain -> totals.merge(gain.stat(), gain.value(), BigDecimal::add));
        Map<Stat, BigDecimal> bonuses = new EnumMap<>(totals);
        bonuses.keySet().removeIf(stat -> !stat.isBonus());
        return new BuildStats(
                total(character.hp(), totals, Stat.HP_PERCENT, Stat.HP),
                total(character.atk() + weaponAtk, totals, Stat.ATK_PERCENT, Stat.ATK),
                total(character.def(), totals, Stat.DEF_PERCENT, Stat.DEF),
                percents.critRate().add(totals.getOrDefault(Stat.CRIT_RATE, BigDecimal.ZERO)),
                percents.critDmg().add(totals.getOrDefault(Stat.CRIT_DMG, BigDecimal.ZERO)),
                percents.energyRegen().add(totals.getOrDefault(Stat.ENERGY_REGEN, BigDecimal.ZERO)),
                bonuses);
    }

    /** A stat in points or in percent, zero for a bonus that the character does not have. */
    public BigDecimal valueOf(Stat stat) {
        return switch (stat) {
            case HP -> BigDecimal.valueOf(hp);
            case ATK -> BigDecimal.valueOf(atk);
            case DEF -> BigDecimal.valueOf(def);
            case CRIT_RATE -> critRate;
            case CRIT_DMG -> critDmg;
            case ENERGY_REGEN -> energyRegen;
            default -> bonuses.getOrDefault(stat, BigDecimal.ZERO);
        };
    }

    // Without decimals, like in the game
    private static int total(int base, Map<Stat, BigDecimal> totals, Stat percent, Stat points) {
        BigDecimal increase = PERCENT.add(totals.getOrDefault(percent, BigDecimal.ZERO));
        return BigDecimal.valueOf(base).multiply(increase).divide(PERCENT)
                .add(totals.getOrDefault(points, BigDecimal.ZERO))
                .setScale(0, RoundingMode.DOWN).intValue();
    }
}
