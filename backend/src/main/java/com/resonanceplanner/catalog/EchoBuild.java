package com.resonanceplanner.catalog;

import java.util.List;

/**
 * An echo with its stats, as a user writes them (D156). The main stat can be null: then only the substats count.
 *
 * @param substats each with one of the values of the game
 */
public record EchoBuild(int rarity, int level, Stat mainStat, List<StatBonus> substats) {}
