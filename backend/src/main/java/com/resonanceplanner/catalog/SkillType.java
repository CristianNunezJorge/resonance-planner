package com.resonanceplanner.catalog;

/**
 * Kind of a node of the skill tree, stored as text (D43). Outro skills and tune breaks have no levels; the maximum
 * level of the others is a game rule (D145).
 */
public enum SkillType {
    NORMAL_ATTACK, RESONANCE_SKILL, FORTE_CIRCUIT, RESONANCE_LIBERATION, INTRO_SKILL, OUTRO_SKILL, TUNE_BREAK,
    INHERENT_SKILL, STAT_BONUS
}
