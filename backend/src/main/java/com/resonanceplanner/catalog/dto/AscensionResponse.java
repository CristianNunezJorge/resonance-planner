package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.UpgradeCost;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** An ascension of a character or of a weapon (D34, D145); atLevel comes from the game rules (D27). */
public record AscensionResponse(
        @Schema(description = "Il grado che si raggiunge", example = "2") int toRank,
        @Schema(description = "Il livello in cui si fa l'ascensione", example = "40") Integer atLevel,
        List<CostResponse> costs) {

    /** The costs of one track, grouped by rank: the ascension to rank 1 happens at the first ascension level. */
    static List<AscensionResponse> listOf(List<UpgradeCost> costs, List<Integer> ascensionLevels) {
        return byStep(costs).entrySet().stream()
                .map(entry -> new AscensionResponse(entry.getKey(), ascensionLevels.get(entry.getKey() - 1),
                        entry.getValue()))
                .toList();
    }

    static Map<Integer, List<CostResponse>> byStep(List<UpgradeCost> costs) {
        Map<Integer, List<CostResponse>> byStep = new TreeMap<>();
        costs.forEach(cost ->
                byStep.computeIfAbsent(cost.getStep(), step -> new ArrayList<>()).add(CostResponse.from(cost)));
        return byStep;
    }
}
