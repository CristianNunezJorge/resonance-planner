package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.UpgradeCost;
import com.resonanceplanner.catalog.Weapon;
import com.resonanceplanner.catalog.WeaponRefinement;
import com.resonanceplanner.catalog.WeaponStats;
import com.resonanceplanner.catalog.WeaponType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** A weapon with the text of its effect for each refinement and the costs of its ascensions (D145). */
public record WeaponDetailResponse(
        @Schema(example = "ages-of-harvest") String id,
        @Schema(example = "Ages of Harvest") String name,
        @Schema(example = "BROADBLADE") WeaponType weaponType,
        @Schema(description = "Stelle: da 1 a 5", example = "5") Integer rarity,
        @Schema(description = "La statistica secondaria, come la scrive il gioco", nullable = true,
                example = "Crit. Rate") String secondaryStat,
        @Schema(description = "null se l'arma non ha un'icona", nullable = true,
                example = "weapons/ages-of-harvest.webp") String icon,
        @Schema(description = "Il nome dell'effetto", example = "Divine Blessing") String effectName,
        List<RefinementResponse> refinements,
        @Schema(description = "70 per le armi da 1 e 2 stelle, 90 per le altre", example = "90") int maxLevel,
        @Schema(description = "ATK e statistica secondaria al livello 1 e al massimo", nullable = true,
                types = {"object", "null"}) StatsResponse stats,
        List<AscensionResponse> ascensions) {

    /** The stats at the two ends of the levels (D156). */
    public record StatsResponse(WeaponStatValues levelOne, WeaponStatValues maxLevel) {

        static StatsResponse of(Weapon weapon, GameRules gameRules) {
            WeaponStats base = weapon.getBaseStats();
            if (base == null) {
                return null;
            }
            int maxLevel = gameRules.maxLevel(ExpTrack.WEAPON, weapon.getRarity());
            return new StatsResponse(WeaponStatValues.of(1, gameRules.weaponStatsAt(base, 1, 0)),
                    WeaponStatValues.of(maxLevel, gameRules.weaponStatsAtMaxLevel(base, weapon.getRarity())));
        }
    }

    public record RefinementResponse(
            @Schema(description = "Da 1 a 5", example = "1") Integer refinement,
            @Schema(example = "Grants 12% Attribute DMG Bonus.") String description) {

        static RefinementResponse from(WeaponRefinement refinement) {
            return new RefinementResponse(refinement.getRefinement(), refinement.getDescription());
        }
    }

    public static WeaponDetailResponse from(Weapon weapon, List<UpgradeCost> costs, GameRules gameRules) {
        return new WeaponDetailResponse(weapon.getId(), weapon.getName(), weapon.getWeaponType(), weapon.getRarity(),
                weapon.getSecondaryStat(), weapon.getIcon(), weapon.getEffectName(),
                weapon.getRefinements().stream().map(RefinementResponse::from).toList(),
                gameRules.maxLevel(ExpTrack.WEAPON, weapon.getRarity()), StatsResponse.of(weapon, gameRules),
                AscensionResponse.listOf(costs, gameRules.ascensionLevels()));
    }
}
