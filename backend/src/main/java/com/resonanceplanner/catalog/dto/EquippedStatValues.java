package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.EquippedStats;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

/** The stats of a character with a weapon, without echoes and without the effect of the weapon (D156). */
public record EquippedStatValues(
        @Schema(example = "10825") int hp,
        @Schema(description = "ATK del personaggio più quello dell'arma", example = "999") int atk,
        @Schema(example = "1258") int def,
        @Schema(description = "In percentuale", example = "29.3") BigDecimal critRate,
        @Schema(description = "In percentuale", example = "150.0") BigDecimal critDmg,
        @Schema(description = "In percentuale", example = "100.0") BigDecimal energyRegen) {

    public static EquippedStatValues from(EquippedStats stats) {
        return new EquippedStatValues(stats.hp(), stats.atk(), stats.def(), ShownPercent.of(stats.critRate()),
                ShownPercent.of(stats.critDmg()), ShownPercent.of(stats.energyRegen()));
    }
}
