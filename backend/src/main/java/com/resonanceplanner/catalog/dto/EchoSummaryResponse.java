package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoClass;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** An echo in the catalog list, without the texts of its skill (D145). */
public record EchoSummaryResponse(
        @Schema(example = "jue") String id,
        @Schema(example = "Jué") String name,
        @Schema(description = "1, 3 o 4", example = "4") Integer cost,
        @Schema(example = "CALAMITY") EchoClass echoClass,
        @Schema(description = "La rarità più bassa che può avere", example = "2") Integer minRarity,
        @Schema(description = "La rarità più alta che può avere", example = "5") Integer maxRarity,
        @Schema(description = "null se l'eco non ha un'icona", nullable = true,
                example = "echoes/jue.webp") String icon,
        List<SonataRefResponse> sonatas) {

    public static EchoSummaryResponse from(Echo echo) {
        return new EchoSummaryResponse(echo.getId(), echo.getName(), echo.getCost(), echo.getEchoClass(),
                echo.getMinRarity(), echo.getMaxRarity(), echo.getIcon(), SonataRefResponse.listOf(echo));
    }
}
