package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.Weapon;
import com.resonanceplanner.catalog.WeaponType;
import io.swagger.v3.oas.annotations.media.Schema;

/** A weapon in the catalog list, without the texts of its effect (D145). */
public record WeaponSummaryResponse(
        @Schema(example = "ages-of-harvest") String id,
        @Schema(example = "Ages of Harvest") String name,
        @Schema(example = "BROADBLADE") WeaponType weaponType,
        @Schema(description = "Stelle: da 1 a 5", example = "5") Integer rarity,
        @Schema(description = "La statistica secondaria, come la scrive il gioco", nullable = true,
                example = "Crit. Rate") String secondaryStat,
        @Schema(description = "null se l'arma non ha un'icona", nullable = true,
                example = "weapons/ages-of-harvest.webp") String icon,
        @Schema(description = "70 per le armi da 1 e 2 stelle, 90 per le altre", example = "90") int maxLevel) {

    public static WeaponSummaryResponse from(Weapon weapon, GameRules gameRules) {
        return new WeaponSummaryResponse(weapon.getId(), weapon.getName(), weapon.getWeaponType(), weapon.getRarity(),
                weapon.getSecondaryStat(), weapon.getIcon(),
                gameRules.maxLevel(ExpTrack.WEAPON, weapon.getRarity()));
    }
}
