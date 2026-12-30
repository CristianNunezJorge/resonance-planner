package com.resonanceplanner.farming.dto;

import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.farming.FarmingPlan.MaterialLine;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** Everything a character needs from level 1 to its maximum (D154), with the part of the levels and of the skills. */
public record CharacterCostResponse(
        @Schema(description = "Livelli e abilità insieme") List<CostLine> total,
        @Schema(description = "Solo i livelli e le ascensioni") List<CostLine> levels,
        @Schema(description = "Solo le abilità, tutte al massimo") List<CostLine> skills) {

    public record CostLine(
            @Schema(description = "Identificativo del materiale; la riga character-exp è l'EXP, in punti",
                    example = "elegy-tacet-core") String materialId,
            @Schema(example = "Elegy Tacet Core") String name,
            @Schema(example = "BOSS_DROP") MaterialCategory category,
            @Schema(example = "46") long quantity) {

        public static CostLine from(MaterialLine line) {
            return new CostLine(line.materialId(), line.name(), line.category(), line.required());
        }
    }
}
