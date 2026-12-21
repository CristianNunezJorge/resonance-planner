package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.UpgradeCost;
import io.swagger.v3.oas.annotations.media.Schema;

/** One material of an upgrade cost. */
public record CostResponse(
        @Schema(example = "elegy-tacet-core") String materialId,
        @Schema(example = "Elegy Tacet Core") String materialName,
        @Schema(example = "3") int quantity) {

    static CostResponse from(UpgradeCost cost) {
        return new CostResponse(cost.getMaterial().getId(), cost.getMaterial().getName(), cost.getQuantity());
    }
}
