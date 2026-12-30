package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Sonata;
import com.resonanceplanner.catalog.SonataEffect;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** A sonata set with its effects (D145). */
public record SonataResponse(
        @Schema(example = "celestial-light") String id,
        @Schema(example = "Celestial Light") String name,
        @Schema(description = "null se il set non ha un'icona", nullable = true,
                example = "sonatas/celestial-light.webp") String icon,
        List<SonataEffectResponse> effects) {

    public record SonataEffectResponse(
            @Schema(description = "Quanti eco del set servono: 1, 2, 3 o 5", example = "2") Integer pieces,
            @Schema(example = "Spectro DMG +10%.") String description) {

        static SonataEffectResponse from(SonataEffect effect) {
            return new SonataEffectResponse(effect.getPieces(), effect.getDescription());
        }
    }

    public static SonataResponse from(Sonata sonata) {
        return new SonataResponse(sonata.getId(), sonata.getName(), sonata.getIcon(),
                sonata.getEffects().stream().map(SonataEffectResponse::from).toList());
    }
}
