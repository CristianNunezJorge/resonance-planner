package com.resonanceplanner.catalog;

import java.util.Arrays;

/** The stats that can be the secondary one of a weapon, with the names of the game. */
public enum WeaponStat {
    HP("HP", Stat.HP_PERCENT),
    ATK("ATK", Stat.ATK_PERCENT),
    DEF("DEF", Stat.DEF_PERCENT),
    CRIT_RATE("Crit. Rate", Stat.CRIT_RATE),
    CRIT_DMG("Crit. DMG", Stat.CRIT_DMG),
    ENERGY_REGEN("Energy Regen", Stat.ENERGY_REGEN);

    private final String label;
    // What it increases: the secondary stat of a weapon is always in percent
    private final Stat stat;

    WeaponStat(String label, Stat stat) {
        this.label = label;
        this.stat = stat;
    }

    public Stat stat() {
        return stat;
    }

    public static WeaponStat ofLabel(String label) {
        return Arrays.stream(values())
                .filter(stat -> stat.label.equals(label))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown secondary stat '" + label + "'"));
    }
}
