package com.resonanceplanner.catalog;

import java.util.Arrays;

/** The stats that can be the secondary one of a weapon, with the names of the game. */
public enum WeaponStat {
    HP("HP"),
    ATK("ATK"),
    DEF("DEF"),
    CRIT_RATE("Crit. Rate"),
    CRIT_DMG("Crit. DMG"),
    ENERGY_REGEN("Energy Regen");

    private final String label;

    WeaponStat(String label) {
        this.label = label;
    }

    public static WeaponStat ofLabel(String label) {
        return Arrays.stream(values())
                .filter(stat -> stat.label.equals(label))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown secondary stat '" + label + "'"));
    }
}
