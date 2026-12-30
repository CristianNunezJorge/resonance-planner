package com.resonanceplanner.catalog;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * How many times the stats of level 1 become at a level and ascension rank, the same for every character (D154). The
 * game rules have the two ends of each rank: between them the stats grow along a straight line.
 */
public record StatGrowthPoint(@Positive int level, @PositiveOrZero int rank, @NotNull @Positive BigDecimal hp,
        @NotNull @Positive BigDecimal atk, @NotNull @Positive BigDecimal def) {

    // The table of the game has four decimals, without rounding up
    static final int GAME_DECIMALS = 4;
    private static final int PRECISE_DECIMALS = 12;

    /** The stats at a level between this point and the end of the same rank, without decimals, like in the game. */
    BaseStats statsAt(BaseStats levelOne, int wantedLevel, StatGrowthPoint end) {
        BigDecimal progress = progressTo(wantedLevel, end);
        return new BaseStats(grow(levelOne.hp(), hp, end.hp, progress), grow(levelOne.atk(), atk, end.atk, progress),
                grow(levelOne.def(), def, end.def, progress));
    }

    /** The ATK of a weapon grows like the HP of a character: in the tables of the game the two are the same (D156). */
    int weaponAtkAt(int levelOneAtk, int wantedLevel, StatGrowthPoint end) {
        return grow(levelOneAtk, hp, end.hp, progressTo(wantedLevel, end));
    }

    private BigDecimal progressTo(int wantedLevel, StatGrowthPoint end) {
        return BigDecimal.valueOf(wantedLevel - level)
                .divide(BigDecimal.valueOf(end.level - level), PRECISE_DECIMALS, RoundingMode.HALF_UP);
    }

    private static int grow(int value, BigDecimal from, BigDecimal to, BigDecimal progress) {
        BigDecimal growth = from.add(to.subtract(from).multiply(progress)).setScale(GAME_DECIMALS, RoundingMode.DOWN);
        return growth.multiply(BigDecimal.valueOf(value)).intValue();
    }
}
