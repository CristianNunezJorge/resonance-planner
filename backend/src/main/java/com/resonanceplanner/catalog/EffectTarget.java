package com.resonanceplanner.catalog;

/** Who gets an effect of the game (D156): only SELF and TEAM count for the character that has it. */
public enum EffectTarget {
    // OTHERS: everyone but the character; NEXT: only who comes on the field after it
    SELF, TEAM, OTHERS, NEXT;

    /** True when it counts also for the character that has it. */
    public boolean includesOwner() {
        return this == SELF || this == TEAM;
    }
}
