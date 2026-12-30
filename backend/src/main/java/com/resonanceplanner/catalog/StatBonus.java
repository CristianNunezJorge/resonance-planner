package com.resonanceplanner.catalog;

import java.math.BigDecimal;

/** What a weapon or an echo adds to a stat (D156): points for HP, ATK and DEF, otherwise percent. */
public record StatBonus(Stat stat, BigDecimal value) {}
