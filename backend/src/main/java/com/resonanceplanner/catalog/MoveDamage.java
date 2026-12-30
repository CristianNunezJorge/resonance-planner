package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.SkillDamage.MoveIncrease;
import java.util.List;

/**
 * What a move does to an enemy (D156).
 *
 * @param level of its skill, null for the Outro Skills
 * @param increases the active ones, already in the values
 * @param amount without a critical hit; for healing and shields the only value; null when it is not counted
 * @param crit with a critical hit, only for the damage
 * @param average of the two, by how often a critical hit comes
 */
public record MoveDamage(Move move, Element element, Integer level, MoveMultiplier multiplier,
        List<MoveIncrease> increases, Integer amount, Integer crit, Integer average) {}
