package com.resonanceplanner.roster.dto;

import com.resonanceplanner.roster.Progress;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** A weapon that the user adds, with or without a character. The levels are checked by RosterRules. */
public record AddWeaponRequest(
        @Schema(description = "Identificativo del catalogo", example = "ages-of-harvest")
        @NotBlank(message = "Scegli un'arma.") String weaponId,
        @Schema(description = "Il personaggio del roster che la usa; null = nessuno", example = "jinhsi", nullable = true)
        String characterId,
        @Schema(description = "Affinamento, da 1 a 5", example = "1")
        @NotNull(message = "Inserisci l'affinamento.")
        @Min(value = 1, message = "L'affinamento va da 1 a 5.")
        @Max(value = 5, message = "L'affinamento va da 1 a 5.") Integer refinement,
        @Schema(description = "Da 1 a 90, o a 70 per le armi da 1 e 2 stelle", example = "1")
        @NotNull(message = "Inserisci il livello attuale.") Integer currentLevel,
        @Schema(description = "Ascensioni fatte, da 0 a 6, o a 4 per le armi da 1 e 2 stelle", example = "0")
        @NotNull(message = "Inserisci il grado attuale.") Integer currentRank,
        @Schema(example = "90") @NotNull(message = "Inserisci il livello obiettivo.") Integer targetLevel,
        @Schema(example = "6") @NotNull(message = "Inserisci il grado obiettivo.") Integer targetRank) {

    public Progress progress() {
        return new Progress(currentLevel, currentRank, targetLevel, targetRank);
    }
}
