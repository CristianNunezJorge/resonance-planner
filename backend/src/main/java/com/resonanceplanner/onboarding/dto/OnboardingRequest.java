package com.resonanceplanner.onboarding.dto;

import com.resonanceplanner.roster.dto.AddCharacterRequest;
import com.resonanceplanner.waveplate.dto.UpdateWaveplateRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * The three steps of the guided setup, sent together at the end (D20, D50): the characters with their levels and
 * goals (the same shape as adding one to the roster), the Waveplate read in the game (the same shape as saving them),
 * the daily play time and, if the user wants, the Union Level (D149). Here a value must only be there: the rules of the
 * game are checked by the service, which answers with every wrong field at once.
 */
public record OnboardingRequest(
        @NotEmpty(message = "Scegli almeno un personaggio.")
        @Size(max = MAX_CHARACTERS, message = "Hai scelto troppi personaggi.")
        List<@NotNull(message = "Scegli un personaggio.") @Valid AddCharacterRequest> characters,

        @NotNull(message = "Inserisci le Waveplate che vedi nel gioco.")
        @Valid
        UpdateWaveplateRequest waveplate,

        @Schema(description = "Minuti di gioco al giorno: 30, 60 o 120", example = "60")
        @NotNull(message = "Scegli quanto giochi al giorno.")
        Integer playTimeMinutes,

        @Schema(description = "Livello Union, da 1 a 80, facoltativo: assente o null = resta quello del profilo. "
                + "I gradi dei personaggi non possono chiederne uno più alto", example = "60", nullable = true)
        Integer unionLevel) {

    /**
     * More than this can only be a mistake or an attack: a character can be chosen only once and the catalog has 61
     * (D147). The limit runs after the list was built; the size of the whole body is limited before, by the
     * limits of Jackson in application.yml.
     */
    public static final int MAX_CHARACTERS = 100;
}
