package com.resonanceplanner.catalog.dto;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** The game shows a percentage with one decimal, without rounding up: 36.45 is 36.4. */
final class ShownPercent {

    private static final int DECIMALS = 1;

    private ShownPercent() {}

    static BigDecimal of(BigDecimal value) {
        return value.setScale(DECIMALS, RoundingMode.DOWN);
    }
}
