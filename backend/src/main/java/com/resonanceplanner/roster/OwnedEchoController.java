package com.resonanceplanner.roster;

import com.resonanceplanner.auth.AuthenticatedUser;
import com.resonanceplanner.common.api.ApiResponse;
import com.resonanceplanner.common.config.OpenApiConfig;
import com.resonanceplanner.roster.dto.OwnedEchoResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The echoes of all the characters of the logged user together (D44, D156); they are written with the build. */
@RestController
@RequestMapping("/api/me/echoes")
@Tag(name = "Roster")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class OwnedEchoController {

    private final BuildService buildService;

    public OwnedEchoController(BuildService buildService) {
        this.buildService = buildService;
    }

    @GetMapping
    @Operation(summary = "I tuoi eco", description = "Gli eco dei tuoi personaggi di cui hai scritto quale eco sono, per confrontarli. Si salvano con `/api/me/roster/{characterId}/build`.")
    public ApiResponse<List<OwnedEchoResponse>> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return ApiResponse.success(buildService.listEchoes(user.id()));
    }
}
