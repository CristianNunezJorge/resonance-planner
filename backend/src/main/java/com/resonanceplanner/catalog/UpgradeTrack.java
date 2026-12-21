package com.resonanceplanner.catalog;

/**
 * What an upgrade cost is for, stored as text (D43, D145). MAIN_SKILL is the same for the five skills with ten levels;
 * STAT_BONUS is the same for the four bonuses of a character.
 */
public enum UpgradeTrack {
    CHARACTER_ASCENSION, MAIN_SKILL, INHERENT_SKILL, STAT_BONUS, WEAPON_ASCENSION;

    /** The costs of a node of the skill tree, or null for the nodes without levels (outro skill, tune break). */
    public static UpgradeTrack of(SkillType type) {
        return switch (type) {
            case NORMAL_ATTACK, RESONANCE_SKILL, FORTE_CIRCUIT, RESONANCE_LIBERATION, INTRO_SKILL -> MAIN_SKILL;
            case INHERENT_SKILL -> INHERENT_SKILL;
            case STAT_BONUS -> STAT_BONUS;
            case OUTRO_SKILL, TUNE_BREAK -> null;
        };
    }

    /** The first step: a main skill starts from level 1, so its first upgrade reaches level 2. */
    public int firstStep() {
        return this == MAIN_SKILL ? 2 : 1;
    }

    /** True for the costs of the skill tree, which ask for a minimum ascension rank. */
    public boolean isSkill() {
        return this == MAIN_SKILL || this == INHERENT_SKILL || this == STAT_BONUS;
    }
}
