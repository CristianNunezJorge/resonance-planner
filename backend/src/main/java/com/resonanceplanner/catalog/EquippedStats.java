package com.resonanceplanner.catalog;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * The stats of a character with a weapon, without echoes (D156). The ATK of the weapon adds to the one of the character,
 * and a secondary stat in HP, ATK or DEF multiplies the total. The effect of the weapon is not counted: it is a text,
 * often with conditions.
 */
public record EquippedStats(int hp, int atk, int def, BigDecimal critRate, BigDecimal critDmg,
        BigDecimal energyRegen) {

    private static final BigDecimal PERCENT = BigDecimal.valueOf(100);

    public static EquippedStats of(BaseStats character, CharacterPercents percents, WeaponStats weapon,
            WeaponStat secondaryStat) {
        BigDecimal bonus = weapon.secondary();
        return new EquippedStats(
                increased(character.hp(), secondaryStat == WeaponStat.HP, bonus),
                increased(character.atk() + weapon.atk(), secondaryStat == WeaponStat.ATK, bonus),
                increased(character.def(), secondaryStat == WeaponStat.DEF, bonus),
                added(percents.critRate(), secondaryStat == WeaponStat.CRIT_RATE, bonus),
                added(percents.critDmg(), secondaryStat == WeaponStat.CRIT_DMG, bonus),
                added(percents.energyRegen(), secondaryStat == WeaponStat.ENERGY_REGEN, bonus));
    }

    // Without decimals, like in the game
    private static int increased(int value, boolean isIncreased, BigDecimal bonus) {
        return isIncreased
                ? BigDecimal.valueOf(value).multiply(PERCENT.add(bonus)).divide(PERCENT, RoundingMode.DOWN).intValue()
                : value;
    }

    private static BigDecimal added(BigDecimal percent, boolean isIncreased, BigDecimal bonus) {
        return isIncreased ? percent.add(bonus) : percent;
    }
}
