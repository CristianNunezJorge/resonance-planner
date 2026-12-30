package com.resonanceplanner.catalog;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * The secondary stat of a weapon goes up in equal steps, one every few levels, whatever its ascension (D156): total is
 * what all the steps together add, as a multiple of the value at level 1.
 */
public record SecondaryStatGrowth(@Positive int everyLevels, @Positive int steps, @NotNull @Positive BigDecimal total) {

    /** The multiplier at a level, like in the table of the game: four decimals, without rounding up. */
    BigDecimal at(int level) {
        return total.multiply(BigDecimal.valueOf(level / everyLevels))
                .divide(BigDecimal.valueOf(steps), StatGrowthPoint.GAME_DECIMALS, RoundingMode.DOWN)
                .add(BigDecimal.ONE);
    }
}
