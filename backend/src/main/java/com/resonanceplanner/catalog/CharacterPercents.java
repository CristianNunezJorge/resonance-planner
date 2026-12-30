package com.resonanceplanner.catalog;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

/** The stats in percent that every character starts with, at any level (D156): 5 is 5%. */
public record CharacterPercents(@NotNull @Positive BigDecimal critRate, @NotNull @Positive BigDecimal critDmg,
        @NotNull @Positive BigDecimal energyRegen) {}
