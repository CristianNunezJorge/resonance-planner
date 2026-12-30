package com.resonanceplanner.catalog;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

/** What a weapon, an echo or a skill adds to a stat (D156): points for HP, ATK and DEF, otherwise percent. */
public record StatBonus(@NotNull Stat stat, @NotNull @Positive BigDecimal value) {}
