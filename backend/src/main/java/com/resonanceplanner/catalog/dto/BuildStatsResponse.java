package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.BuildStats;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** The stats of a character with weapon and echoes, without the effects written as texts (D156). */
public record BuildStatsResponse(
        EquippedStatValues stats,
        @Schema(description = "Bonus alle cure e ai danni, solo quelli che ci sono") List<StatValue> bonuses) {

    public static BuildStatsResponse from(BuildStats stats) {
        return new BuildStatsResponse(EquippedStatValues.from(stats),
                stats.bonuses().entrySet().stream()
                        .map(bonus -> StatValue.from(new StatBonus(bonus.getKey(), bonus.getValue())))
                        .toList());
    }
}
