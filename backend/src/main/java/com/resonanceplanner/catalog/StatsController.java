package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.catalog.dto.EchoStatRulesResponse;
import com.resonanceplanner.catalog.dto.EchoStatsRequest;
import com.resonanceplanner.catalog.dto.EchoStatsResponse;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.WeaponStatValues;
import com.resonanceplanner.common.api.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Stats at the levels chosen by the user, public like the catalog (D156). The two POST save nothing: an echo with its
 * substats is too much for the parameters of an address.
 */
@RestController
@RequestMapping(StatsController.BASE_PATH)
@Tag(name = "Catalogo")
public class StatsController {

    static final String BASE_PATH = "/api/game";

    /** The only POST of the catalog that everybody can use, for SecurityConfig. */
    public static final String[] PUBLIC_POST_PATHS =
            {BASE_PATH + "/echoes/stats", BASE_PATH + "/characters/*/build-stats"};

    private final StatsService statsService;
    private final BuildStatsService buildStatsService;

    public StatsController(StatsService statsService, BuildStatsService buildStatsService) {
        this.statsService = statsService;
        this.buildStatsService = buildStatsService;
    }

    @GetMapping("/characters/{id}/stats")
    @Operation(summary = "Statistiche a un livello", description = "HP, ATK e DEF di base a un livello, senza arma ed eco. 400 se il livello non esiste con quel grado di ascensione, 404 se l'identificativo non esiste.")
    public ApiResponse<StatValues> getCharacterStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Parameter(description = "Livello, da 1 a 90", example = "78") @RequestParam int level,
            @Parameter(description = "Grado di ascensione, da 0 a 6", example = "5") @RequestParam int rank) {
        return ApiResponse.success(statsService.getCharacterStats(id, level, rank));
    }

    @GetMapping("/weapons/{id}/stats")
    @Operation(summary = "Statistiche di un'arma a un livello", description = "ATK e statistica secondaria a un livello. 400 se il livello non esiste con quel grado di ascensione, 404 se l'identificativo non esiste.")
    public ApiResponse<WeaponStatValues> getWeaponStats(
            @Parameter(description = "Identificativo dell'arma", example = "ages-of-harvest") @PathVariable String id,
            @Parameter(description = "Livello, da 1 a 90 (70 per le armi da 1 e 2 stelle)", example = "78") @RequestParam int level,
            @Parameter(description = "Grado di ascensione, da 0 a 6", example = "5") @RequestParam int rank) {
        return ApiResponse.success(statsService.getWeaponStats(id, level, rank));
    }

    @PostMapping("/characters/{id}/build-stats")
    @Operation(summary = "Statistiche complete", description = "Le statistiche di un personaggio con arma, eco, set, abilità e catena che scrivi, tutti facoltativi. Dei loro effetti conta solo la parte sempre attiva, elencata nella risposta: quella con una condizione no. Con un nemico calcola anche i danni, le cure e gli scudi di ogni mossa, al livello delle abilità scritte (1 se mancano), e il danno totale di una rotazione divisa in fasi, dove si accendono anche gli effetti con una condizione. Con i compagni ci sono anche quelli che loro danno al personaggio. Non salva niente. 400 con i campi sbagliati, 404 se un identificativo non esiste.")
    public ApiResponse<BuildStatsResponse> getBuildStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Valid @RequestBody BuildStatsRequest request) {
        return ApiResponse.success(buildStatsService.getBuildStats(id, request));
    }

    @GetMapping("/echo-stats")
    @Operation(summary = "Regole delle statistiche degli eco", description = "Le statistiche principali per ogni costo e i valori possibili delle secondarie.")
    public ApiResponse<EchoStatRulesResponse> getEchoStatRules() {
        return ApiResponse.success(statsService.getEchoStatRules());
    }

    @PostMapping("/echoes/stats")
    @Operation(summary = "Statistiche di un eco", description = "Quanto valgono le statistiche di un eco al suo livello e quanto sono buone le secondarie. Non salva niente. 400 con i campi sbagliati, 404 se l'eco non esiste.")
    public ApiResponse<EchoStatsResponse> getEchoStats(@Valid @RequestBody EchoStatsRequest request) {
        return ApiResponse.success(statsService.getEchoStats(request));
    }
}
