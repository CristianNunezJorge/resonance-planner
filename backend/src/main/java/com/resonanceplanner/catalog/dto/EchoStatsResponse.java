package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoBuild;
import com.resonanceplanner.catalog.EchoStatCalculator;
import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/** The stats of an echo at its level, and how good its substats are (D156). */
public record EchoStatsResponse(
        @Schema(description = "null se la statistica principale non è scritta", nullable = true,
                types = {"object", "null"}) StatValue mainStat,
        @Schema(description = "La seconda statistica, fissa per ogni costo") StatValue secondStat,
        List<RatedSubstat> substats,
        @Schema(description = "Quanto le secondarie sono vicine a cinque al massimo, in percentuale: quelle che "
                + "mancano valgono zero", example = "82") int quality) {

    public record RatedSubstat(
            @Schema(example = "CRIT_DMG") Stat stat,
            @Schema(example = "17.4") BigDecimal value,
            @Schema(description = "Quanto è vicina al suo valore massimo, in percentuale", example = "82")
            int quality) {}

    public static EchoStatsResponse of(Echo echo, EchoBuild build, EchoStatCalculator calculator) {
        StatBonus main = calculator.mainOf(echo, build);
        return new EchoStatsResponse(main == null ? null : StatValue.from(main),
                StatValue.from(calculator.secondOf(echo, build.rarity(), build.level())),
                build.substats().stream()
                        .map(substat -> new RatedSubstat(substat.stat(), substat.value(),
                                rounded(calculator.qualityOf(substat))))
                        .toList(),
                rounded(calculator.qualityOf(build)));
    }

    private static int rounded(BigDecimal percent) {
        return percent.setScale(0, RoundingMode.HALF_UP).intValue();
    }
}
