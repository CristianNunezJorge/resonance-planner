package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.GameRules;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * The game rules the frontend needs: Waveplate limits, ascension levels, play time options, the day from which the
 * offset of a recurring event is counted (D29, D122), the Union Levels of the ranks and the maximum levels of the echoes
 * (D145).
 */
public record GameRulesResponse(
        Regeneration waveplate,
        @Schema(example = "{\"max\": 480, \"regenMinutes\": 12}") Regeneration waveplateCrystals,
        @Schema(description = "I livelli in cui si fa un'ascensione", example = "[20, 40, 50, 60, 70, 80]") List<Integer> ascensionLevels,
        @Schema(example = "90") int maxLevel,
        @Schema(description = "Minuti di gioco al giorno che si possono scegliere", example = "[30, 60, 120]")
        List<Integer> playTimeOptionsMinutes,
        @Schema(description = "Il giorno da cui si contano le partenze degli eventi ricorrenti", example = "2026-10-01")
        LocalDate demoEventsAnchorDate,
        @Schema(description = "Il livello Union più alto del gioco", example = "80") int maxUnionLevel,
        @Schema(description = "Il livello Union minimo di ogni grado di ascensione, dal grado 0",
                example = "[1, 10, 20, 30, 40, 50, 60]")
        List<Integer> minUnionLevelByRank,
        @Schema(description = "Il livello massimo di un eco per ogni rarità",
                example = "{\"2\": 10, \"3\": 15, \"4\": 20, \"5\": 25}")
        Map<Integer, Integer> echoMaxLevels) {

    public record Regeneration(
            @Schema(example = "240") int max,
            @Schema(description = "Minuti per ricaricarne una", example = "6") int regenMinutes) {}

    public static GameRulesResponse from(GameRules rules) {
        return new GameRulesResponse(
                new Regeneration(rules.waveplate().max(), rules.waveplate().regenMinutes()),
                new Regeneration(rules.waveplateCrystals().max(), rules.waveplateCrystals().regenMinutes()),
                rules.ascensionLevels(),
                rules.maxLevel(),
                rules.playTimeOptionsMinutes(),
                rules.demoEventsAnchorDate(),
                rules.maxUnionLevel(),
                rules.minUnionLevelByRank(),
                rules.echoMaxLevels());
    }
}
