package com.resonanceplanner.roster;

import com.resonanceplanner.auth.AuthenticatedUser;
import com.resonanceplanner.common.api.ApiResponse;
import com.resonanceplanner.common.config.OpenApiConfig;
import com.resonanceplanner.roster.dto.AddWeaponRequest;
import com.resonanceplanner.roster.dto.UpdateWeaponRequest;
import com.resonanceplanner.roster.dto.WeaponEntryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** The weapons of the logged user: no user in the URL, it is the one of the token (D44). */
@RestController
@RequestMapping("/api/me/weapons")
@Tag(name = "Armi", description = "Le armi di chi ha fatto il login, con livello e grado attuali e obiettivo.")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class WeaponController {

    private final WeaponService weaponService;

    public WeaponController(WeaponService weaponService) {
        this.weaponService = weaponService;
    }

    @GetMapping
    @Operation(summary = "Le mie armi", description = "Nell'ordine in cui sono state aggiunte, con il personaggio che le usa. Nome, tipo ed effetto sono nel catalogo pubblico (`/api/game/weapons`).")
    public ApiResponse<List<WeaponEntryResponse>> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return ApiResponse.success(weaponService.list(user.id()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Aggiungi un'arma", description = "Anche più copie della stessa, al massimo 200 armi in tutto (409). Il personaggio è facoltativo: deve essere nel tuo roster, usare quel tipo di arma (400) e non averne già una (409).")
    public ApiResponse<WeaponEntryResponse> add(@AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody AddWeaponRequest request) {
        return ApiResponse.success(weaponService.add(user.id(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifica un'arma", description = "Livelli, affinamento e personaggio, con le stesse regole dell'aggiunta. 404 se l'arma non è tua.")
    public ApiResponse<WeaponEntryResponse> update(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "Identificativo della tua arma", example = "12") @PathVariable Long id,
            @Valid @RequestBody UpdateWeaponRequest request) {
        return ApiResponse.success(weaponService.update(user.id(), id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Togli un'arma", description = "404 se l'arma non è tua. 204 senza contenuto.")
    public void delete(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "Identificativo della tua arma", example = "12") @PathVariable Long id) {
        weaponService.delete(user.id(), id);
    }
}
