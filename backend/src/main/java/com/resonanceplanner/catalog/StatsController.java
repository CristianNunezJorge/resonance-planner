package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.catalog.dto.EchoStatRulesResponse;
import com.resonanceplanner.catalog.dto.EchoStatsRequest;
import com.resonanceplanner.catalog.dto.EchoStatsResponse;
import com.resonanceplanner.catalog.dto.EquippedStatValues;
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

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/characters/{id}/stats")
    @Operation(summary = "Statistiche a un livello", description = "HP, ATK e DEF di base a un livello, senza arma ed eco. 400 se il livello non esiste con quel grado di ascensione, 404 se l'identificativo non esiste.")
    public ApiResponse<StatValues> getCharacterStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Parameter(description = "Livello, da 1 a 90", example = "78") @RequestParam int level,
            @Parameter(description = "Grado di ascensione, da 0 a 6", example = "5") @RequestParam int rank) {
        return ApiResponse.success(statsService.getCharacterStats(id, level, rank));
    }

    @GetMapping("/characters/{id}/equipped-stats")
    @Operation(summary = "Statistiche con un'arma", description = "Le statistiche di un personaggio con un'arma, senza eco e senza l'effetto dell'arma. 400 se l'arma non è del suo tipo o un livello non esiste con quel grado di ascensione, 404 se un identificativo non esiste.")
    public ApiResponse<EquippedStatValues> getEquippedStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Parameter(description = "Livello del personaggio, da 1 a 90", example = "90") @RequestParam int level,
            @Parameter(description = "Grado di ascensione del personaggio, da 0 a 6", example = "6") @RequestParam int rank,
            @Parameter(description = "Identificativo dell'arma", example = "ages-of-harvest") @RequestParam String weaponId,
            @Parameter(description = "Livello dell'arma", example = "90") @RequestParam int weaponLevel,
            @Parameter(description = "Grado di ascensione dell'arma", example = "6") @RequestParam int weaponRank) {
        return ApiResponse.success(
                statsService.getEquippedStats(id, level, rank, weaponId, weaponLevel, weaponRank));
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
    @Operation(summary = "Statistiche con arma ed eco", description = "Le statistiche di un personaggio con l'arma e gli eco che scrivi, tutti facoltativi. Gli effetti dell'arma e dei set non sono contati. Non salva niente. 400 con i campi sbagliati, 404 se un identificativo non esiste.")
    public ApiResponse<BuildStatsResponse> getBuildStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Valid @RequestBody BuildStatsRequest request) {
        return ApiResponse.success(statsService.getBuildStats(id, request));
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
