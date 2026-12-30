package com.resonanceplanner.catalog;

import java.util.List;

/**
 * A bonus that counts in the stats of a character, and where it comes from (D156).
 *
 * @param name of the weapon, set, echo, skill or node; null for the bonuses of the skill tree, which have none
 * @param number the pieces of a set, the position of a node of the chain; null for the others
 */
public record CountedBonus(BonusSource source, String name, Integer number, List<StatBonus> bonuses) {}
