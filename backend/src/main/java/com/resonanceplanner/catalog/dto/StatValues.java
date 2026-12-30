package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.BaseStats;
import io.swagger.v3.oas.annotations.media.Schema;

/** The base stats of a character at a level, without weapon and echoes (D154). */
public record StatValues(
        @Schema(example = "90") int level,
        @Schema(example = "10825") int hp,
        @Schema(example = "412") int atk,
        @Schema(example = "1258") int def) {

    public static StatValues of(int level, BaseStats stats) {
        return new StatValues(level, stats.hp(), stats.atk(), stats.def());
    }
}
