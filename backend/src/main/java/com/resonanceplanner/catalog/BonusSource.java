package com.resonanceplanner.catalog;

/** Where a bonus or an effect comes from (D156), in the order they are listed. */
public enum BonusSource {
    WEAPON, SONATA, MAIN_ECHO, MAIN_SKILL, INHERENT_SKILL, STAT_BONUS, CHAIN_NODE;

    /** True for what more than one character can wear at the same time. */
    boolean isWorn() {
        return this == WEAPON || this == SONATA || this == MAIN_ECHO;
    }
}
