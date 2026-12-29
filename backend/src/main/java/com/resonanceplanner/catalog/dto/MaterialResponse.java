package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialCategory;
import io.swagger.v3.oas.annotations.media.Schema;

/** A material of the catalog; exp is only set for the materials that give EXP. */
public record MaterialResponse(
        @Schema(example = "medium-resonance-potion") String id,
        @Schema(example = "Medium Resonance Potion") String name,
        @Schema(example = "CHARACTER_EXP") MaterialCategory category,
        @Schema(description = "Solo per i materiali che danno esperienza: i punti di uno", nullable = true, example = "3000")
        Integer exp,
        @Schema(description = "La famiglia dei materiali che si sintetizzano 3 a 1; null per gli altri",
                nullable = true, example = "null") String series,
        @Schema(description = "Il grado nella famiglia, da 1 a 4; null per gli altri", nullable = true,
                example = "null") Integer tier,
        @Schema(description = "null se il materiale non ha un'icona", nullable = true,
                example = "materials/shell-credit.webp") String icon) {

    public static MaterialResponse from(Material material) {
        return new MaterialResponse(material.getId(), material.getName(), material.getCategory(), material.getExp(),
                material.getSeries(), material.getTier(), material.getIcon());
    }
}
