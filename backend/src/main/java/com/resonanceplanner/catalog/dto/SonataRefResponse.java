package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.Sonata;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** A sonata set named by an echo: the effects are in the list of the sets. */
public record SonataRefResponse(
        @Schema(example = "celestial-light") String id,
        @Schema(example = "Celestial Light") String name) {

    static SonataRefResponse from(Sonata sonata) {
        return new SonataRefResponse(sonata.getId(), sonata.getName());
    }

    static List<SonataRefResponse> listOf(Echo echo) {
        return echo.getSonatas().stream().map(SonataRefResponse::from).toList();
    }
}
