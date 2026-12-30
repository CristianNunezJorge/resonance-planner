package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.WeaponStats;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

/** The stats of a weapon at a level (D156). */
public record WeaponStatValues(
        @Schema(example = "90") int level,
        @Schema(example = "587") int atk,
        @Schema(description = "La statistica secondaria, in percentuale", example = "24.3") BigDecimal secondary) {

    public static WeaponStatValues of(int level, WeaponStats stats) {
        return new WeaponStatValues(level, stats.atk(), ShownPercent.of(stats.secondary()));
    }
}
