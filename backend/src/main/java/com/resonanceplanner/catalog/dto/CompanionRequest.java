package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.dto.BuildStatsRequest.SkillLevel;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Another character of the team with what it wears and unlocked, to know which effects it gives (D156). */
public record CompanionRequest(
        @Schema(description = "Un personaggio diverso dagli altri della squadra", example = "verina")
        @NotBlank(message = "Scegli il compagno.") String characterId,
        @Schema(example = "90") @NotNull(message = LEVEL_MISSING) Integer level,
        @Schema(example = "6") @NotNull(message = RANK_MISSING) Integer rank,
        @Schema(description = "null = senza arma", nullable = true, types = {"object", "null"})
        @Valid WornWeapon weapon,
        @Schema(description = "Come quelli del personaggio")
        @NotNull(message = ECHOES_MISSING) @Size(max = MAX_ECHOES, message = TOO_MANY_ECHOES)
        List<@NotNull(message = "Questo eco è vuoto.") @Valid WornEcho> echoes,
        @Schema(description = "Contano le Inherent Skill e i bonus alle statistiche. null = nessuna", nullable = true)
        @Size(max = MAX_SKILLS, message = TOO_MANY_SKILLS)
        List<@NotNull(message = "Questa abilità è vuota.") @Valid SkillLevel> skills,
        @Schema(description = "Da 0 a 6. null = nessuno", nullable = true, example = "0")
        @Min(value = 0, message = CHAIN_RANGE) @Max(value = MAX_CHAIN_NODES, message = CHAIN_RANGE)
        Integer chainNodes,
        @Schema(description = "true se il personaggio entra in campo subito dopo di lui: solo così riceve i suoi "
                + "effetti per chi entra dopo (NEXT). null = false", nullable = true, example = "true")
        Boolean entersBefore) implements EquippedBuild {

    public CompanionRequest {
        skills = skills == null ? List.of() : skills;
        chainNodes = chainNodes == null ? 0 : chainNodes;
        entersBefore = Boolean.TRUE.equals(entersBefore);
    }
}
