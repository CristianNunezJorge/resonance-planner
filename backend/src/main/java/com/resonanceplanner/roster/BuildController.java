package com.resonanceplanner.roster;

import com.resonanceplanner.auth.AuthenticatedUser;
import com.resonanceplanner.common.api.ApiResponse;
import com.resonanceplanner.common.config.OpenApiConfig;
import com.resonanceplanner.roster.dto.BuildRequest;
import com.resonanceplanner.roster.dto.BuildResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Chain, skills and echoes of a character in the roster of the logged user (D44, D145). */
@RestController
@RequestMapping("/api/me/roster/{characterId}/build")
@Tag(name = "Roster")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class BuildController {

    private final BuildService buildService;

    public BuildController(BuildService buildService) {
        this.buildService = buildService;
    }

    @GetMapping
    @Operation(summary = "Catena, abilità ed eco", description = "Quello che hai salvato per un personaggio del tuo roster. 404 se il personaggio non è nel roster. L'arma è in `/api/me/weapons`.")
    public ApiResponse<BuildResponse> get(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi")
            @PathVariable String characterId) {
        return ApiResponse.success(buildService.get(user.id(), characterId));
    }

    @PutMapping
    @Operation(summary = "Salva catena, abilità ed eco", description = "Sostituisce tutto quello che era salvato. Il livello di un'abilità è limitato dal grado attuale del personaggio, il suo obiettivo dal grado obiettivo; il livello di un eco dalla rarità. Se un valore non è valido, 400 con tutti i campi sbagliati e non si salva niente. 404 se il personaggio non è nel roster.")
    public ApiResponse<BuildResponse> replace(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi")
            @PathVariable String characterId,
            @Valid @RequestBody BuildRequest request) {
        return ApiResponse.success(buildService.replace(user.id(), characterId, request));
    }
}
