package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.EchoStatRules;
import com.resonanceplanner.catalog.Stat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** What the forms need to write the stats of an echo (D156): the same rules the server checks with. */
public record EchoStatRulesResponse(
        @Schema(description = "Il costo totale degli eco di un personaggio", example = "12") int maxTotalCost,
        @Schema(description = "Una secondaria nuova ogni tanti livelli", example = "5") int levelsPerSubstat,
        @Schema(description = "Quante secondarie ha un eco al massimo, per rarità",
                example = "{\"2\": 0, \"3\": 3, \"4\": 4, \"5\": 5}") Map<Integer, Integer> maxSubstats,
        List<CostStats> costs,
        List<SubstatValues> substats) {

    public record CostStats(
            @Schema(example = "4") int cost,
            @Schema(description = "Le statistiche principali possibili", example = "[\"CRIT_RATE\", \"CRIT_DMG\"]")
            List<Stat> mainStats) {}

    public record SubstatValues(
            @Schema(example = "CRIT_DMG") Stat stat,
            @Schema(description = "I valori possibili, dal più basso", example = "[12.6, 13.8, 15.0]")
            List<BigDecimal> values) {}

    public static EchoStatRulesResponse from(EchoStatRules rules) {
        return new EchoStatRulesResponse(rules.maxTotalCost(), rules.levelsPerSubstat(), rules.maxSubstats(),
                rules.costs().stream()
                        .map(item -> new CostStats(item.cost(),
                                item.mainStats().stream().map(EchoStatRules.MainStat::stat).toList()))
                        .toList(),
                rules.substats().stream().map(item -> new SubstatValues(item.stat(), item.values())).toList());
    }
}
