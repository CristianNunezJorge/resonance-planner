package com.resonanceplanner.roster.dto;

import com.resonanceplanner.roster.Progress;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/** New levels and goal of a character that is already in the roster: the character is the one of the URL. */
public record UpdateCharacterRequest(
        @Schema(description = "Da 1 a 90", example = "20")
        @NotNull(message = "Inserisci il livello attuale.") Integer currentLevel,
        @Schema(description = "Ascensioni fatte, da 0 a 6: ai livelli 20, 40, 50, 60, 70 e 80", example = "1")
        @NotNull(message = "Inserisci il grado attuale.") Integer currentRank,
        @Schema(example = "40") @NotNull(message = "Inserisci il livello obiettivo.") Integer targetLevel,
        @Schema(example = "2") @NotNull(message = "Inserisci il grado obiettivo.") Integer targetRank) {

    public Progress progress() {
        return new Progress(currentLevel, currentRank, targetLevel, targetRank);
    }
}
