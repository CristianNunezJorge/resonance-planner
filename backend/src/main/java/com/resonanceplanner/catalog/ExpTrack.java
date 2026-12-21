package com.resonanceplanner.catalog;

/** What gains EXP, stored as text (D43, D145): weapons and echoes have a table for each rarity, characters one. */
public enum ExpTrack {
    CHARACTER, WEAPON, ECHO;

    /** The level before any EXP: the echoes start from 0. */
    public int firstLevel() {
        return this == ECHO ? 0 : 1;
    }
}
