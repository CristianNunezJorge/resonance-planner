package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.SkillDamage.MoveIncrease;
import java.math.BigDecimal;
import java.util.List;

/**
 * What a move does to an enemy (D156).
 *
 * @param id the one of the move for this character, to put it in a rotation
 * @param attack the type of its damage, which an effect can change; null when it deals none
 * @param level of its skill, null for the Outro Skills and for the echoes
 * @param increases the active ones, already in the values
 * @param amount without a critical hit; for healing and shields the only value; null when it is not counted
 * @param crit with a critical hit, only for the damage
 * @param average of the two, by how often a critical hit comes
 * @param exactAverage the same with its decimals, for the totals
 */
public record MoveDamage(String id, Move move, Element element, AttackType attack, Integer level,
        MoveMultiplier multiplier, List<MoveIncrease> increases, Integer amount, Integer crit, Integer average,
        BigDecimal exactAverage) {}
