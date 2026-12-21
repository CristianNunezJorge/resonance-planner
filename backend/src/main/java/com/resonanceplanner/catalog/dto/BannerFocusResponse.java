package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.GameCharacter;
import io.swagger.v3.oas.annotations.media.Schema;

/** The point of the illustration of a character that its card keeps in view (D142). */
@Schema(description = "Il punto dell'illustrazione che la card tiene in vista (il volto), in percentuale")
public record BannerFocusResponse(
        @Schema(description = "Percentuale della larghezza, da 0 a 100", example = "50") int x,
        @Schema(description = "Percentuale dell'altezza, da 0 a 100", example = "11") int y) {

    /** The point in view, or null when the character has no illustration. */
    public static BannerFocusResponse from(GameCharacter character) {
        if (character.getBanner() == null) {
            return null;
        }
        return new BannerFocusResponse(character.getBannerFocusX(), character.getBannerFocusY());
    }
}
