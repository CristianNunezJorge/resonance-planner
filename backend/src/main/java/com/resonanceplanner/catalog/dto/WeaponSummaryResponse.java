package com.resonanceplanner.catalog.dto;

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
        @Schema(description = "null se l'arma non ha un'icona", nullable = true, example = "null") String icon) {

    public static WeaponSummaryResponse from(Weapon weapon) {
        return new WeaponSummaryResponse(weapon.getId(), weapon.getName(), weapon.getWeaponType(), weapon.getRarity(),
                weapon.getSecondaryStat(), weapon.getIcon());
    }
}
