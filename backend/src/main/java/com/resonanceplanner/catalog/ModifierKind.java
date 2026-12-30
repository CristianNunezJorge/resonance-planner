package com.resonanceplanner.catalog;

/** What an effect of the game changes (D156): every kind has its own place in the formula of the damage. */
public enum ModifierKind {
    STAT,
    // Adds to the bonuses of the element and of the type, but only for some moves
    DAMAGE_BONUS,
    // The amplifications add up between them, and then multiply all the rest
    AMPLIFICATION,
    DEF_IGNORE,
    RES_REDUCTION,
    // Of some moves only: otherwise they are a STAT
    CRIT_RATE,
    CRIT_DMG,
    MULTIPLIER,
    // The move becomes of another type, with its bonuses
    COUNTS_AS;

    /** True for what who plays can write by hand: it is worth for every move. */
    public boolean isWritable() {
        return this == STAT || this == AMPLIFICATION || this == DEF_IGNORE || this == RES_REDUCTION;
    }
}
