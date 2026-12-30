package com.resonanceplanner.catalog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** What a character wears, to know its stats (D156). Nothing is saved. */
public record BuildStatsRequest(
        @Schema(description = "Livello del personaggio", example = "90")
        @NotNull(message = "Inserisci il livello.") Integer level,
        @Schema(description = "Grado di ascensione del personaggio", example = "6")
        @NotNull(message = "Inserisci il grado di ascensione.") Integer rank,
        @Schema(description = "null = senza arma", nullable = true, types = {"object", "null"})
        @Valid WornWeapon weapon,
        @Schema(description = "Gli eco, al massimo cinque e con costo totale 12")
        @NotNull(message = "Inserisci gli eco, anche nessuno.")
        @Size(max = MAX_ECHOES, message = "Un personaggio ha al massimo 5 eco.")
        List<@NotNull(message = "Questo eco è vuoto.") @Valid EchoStatsRequest> echoes) {

    private static final int MAX_ECHOES = 5;

    public record WornWeapon(
            @Schema(example = "ages-of-harvest") @NotBlank(message = "Scegli un'arma.") String weaponId,
            @Schema(example = "90") @NotNull(message = "Inserisci il livello dell'arma.") Integer level,
            @Schema(example = "6") @NotNull(message = "Inserisci il grado dell'arma.") Integer rank) {}
}
