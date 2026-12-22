package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.WeaponType;
import io.swagger.v3.oas.annotations.media.Schema;

/** A character in the catalog list, without the ascension costs. */
public record CharacterSummaryResponse(
        @Schema(example = "jinhsi") String id,
        @Schema(example = "Jinhsi") String name,
        @Schema(example = "SPECTRO") Element element,
        @Schema(example = "BROADBLADE") WeaponType weaponType,
        @Schema(description = "Stelle: 4 o 5", example = "5") Integer rarity,
        @Schema(example = "Main Damage Dealer") String role,
        @Schema(description = "Uguale per i personaggi che condividono livello e ascensioni, come i quattro Rover;"
                + " null per gli altri", example = "rover", nullable = true) String levelGroup,
        @Schema(description = "Percorso dell'icona nel sito", example = "characters/jinhsi.webp") String icon,
        @Schema(description = "Percorso dell'illustrazione dietro la card; null se il personaggio non ce l'ha",
                example = "characters/banners/jinhsi.webp", nullable = true) String banner,
        @Schema(nullable = true, types = {"object", "null"}) BannerFocusResponse bannerFocus) {

    public static CharacterSummaryResponse from(GameCharacter character) {
        return new CharacterSummaryResponse(character.getId(), character.getName(), character.getElement(),
                character.getWeaponType(), character.getRarity(), character.getRole(), character.getLevelGroup(),
                character.getIcon(), character.getBanner(), BannerFocusResponse.from(character));
    }
}
