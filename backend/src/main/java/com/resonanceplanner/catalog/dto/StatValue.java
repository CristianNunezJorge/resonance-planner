package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.math.RoundingMode;

/** A stat with its value: points for HP, ATK and DEF, otherwise percent (D156). */
public record StatValue(
        @Schema(example = "CRIT_RATE") Stat stat,
        @Schema(example = "22.0") BigDecimal value) {

    public static StatValue from(StatBonus bonus) {
        return new StatValue(bonus.stat(), bonus.stat().isPoints()
                ? bonus.value().setScale(0, RoundingMode.DOWN)
                : ShownPercent.of(bonus.value()));
    }
}
