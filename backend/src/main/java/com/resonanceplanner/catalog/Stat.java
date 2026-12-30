package com.resonanceplanner.catalog;

/** The stats that echoes and weapons can give (D156). HP, ATK and DEF are points, all the others are in percent. */
public enum Stat {
    HP,
    ATK,
    DEF,
    HP_PERCENT,
    ATK_PERCENT,
    DEF_PERCENT,
    CRIT_RATE,
    CRIT_DMG,
    ENERGY_REGEN,
    HEALING_BONUS,
    GLACIO_DMG,
    FUSION_DMG,
    ELECTRO_DMG,
    AERO_DMG,
    SPECTRO_DMG,
    HAVOC_DMG,
    BASIC_ATTACK_DMG,
    HEAVY_ATTACK_DMG,
    RESONANCE_SKILL_DMG,
    RESONANCE_LIBERATION_DMG;

    /** True for the stats counted in points: the game shows them without decimals. */
    public boolean isPoints() {
        return compareTo(DEF) <= 0;
    }

    /** True for the bonuses that a character does not have at the start: healing, elements and kinds of attack. */
    public boolean isBonus() {
        return compareTo(HEALING_BONUS) >= 0;
    }
}
