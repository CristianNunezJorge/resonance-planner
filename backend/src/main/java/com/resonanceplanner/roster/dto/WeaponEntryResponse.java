package com.resonanceplanner.roster.dto;

import com.resonanceplanner.roster.OwnedWeapon;
import com.resonanceplanner.roster.Progress;
import io.swagger.v3.oas.annotations.media.Schema;

/** A weapon of the user. Name, type and icon are in the public catalog. */
public record WeaponEntryResponse(
        @Schema(example = "12") Long id,
        @Schema(example = "ages-of-harvest") String weaponId,
        @Schema(description = "Il personaggio che la usa; null = nessuno", example = "jinhsi", nullable = true)
        String characterId,
        @Schema(example = "1") int refinement,
        @Schema(example = "1") int currentLevel,
        @Schema(example = "0") int currentRank,
        @Schema(example = "90") int targetLevel,
        @Schema(example = "6") int targetRank) {

    public static WeaponEntryResponse from(OwnedWeapon owned, String characterId) {
        Progress progress = owned.getProgress();
        return new WeaponEntryResponse(owned.getId(), owned.getWeaponId(), characterId, owned.getRefinement(),
                progress.currentLevel(), progress.currentRank(), progress.targetLevel(), progress.targetRank());
    }
}
