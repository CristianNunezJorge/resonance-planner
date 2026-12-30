package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.CharacterDetailResponse;
import com.resonanceplanner.catalog.dto.CharacterSummaryResponse;
import com.resonanceplanner.catalog.dto.EchoDetailResponse;
import com.resonanceplanner.catalog.dto.EchoSummaryResponse;
import com.resonanceplanner.catalog.dto.EquippedStatValues;
import com.resonanceplanner.catalog.dto.FarmingSourceResponse;
import com.resonanceplanner.catalog.dto.GameRulesResponse;
import com.resonanceplanner.catalog.dto.MaterialResponse;
import com.resonanceplanner.catalog.dto.SonataResponse;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.WeaponDetailResponse;
import com.resonanceplanner.catalog.dto.WeaponStatValues;
import com.resonanceplanner.catalog.dto.WeaponSummaryResponse;
import com.resonanceplanner.common.api.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Public catalog of the game, readable without login (D49). */
@RestController
@RequestMapping("/api/game")
@Tag(name = "Catalogo", description = "Personaggi, armi, eco, set, materiali, fonti di farming e regole di gioco. Non serve il login.")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/rules")
    @Operation(summary = "Regole di gioco", description = "Massimi e ricarica di Waveplate e Crystals, livelli di ascensione, opzioni di tempo di gioco.")
    public ApiResponse<GameRulesResponse> getRules() {
        return ApiResponse.success(catalogService.getRules());
    }

    @GetMapping("/characters")
    @Operation(summary = "Elenco dei personaggi", description = "Tutti i personaggi del catalogo, in ordine di nome.")
    public ApiResponse<List<CharacterSummaryResponse>> listCharacters() {
        return ApiResponse.success(catalogService.listCharacters());
    }

    @GetMapping("/characters/{id}")
    @Operation(summary = "Dettaglio di un personaggio", description = "Il personaggio con i materiali di ogni ascensione, le abilità e la catena di risonanza. 404 se l'identificativo non esiste.")
    public ApiResponse<CharacterDetailResponse> getCharacter(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id) {
        return ApiResponse.success(catalogService.getCharacter(id));
    }

    @GetMapping("/characters/{id}/stats")
    @Operation(summary = "Statistiche a un livello", description = "HP, ATK e DEF di base a un livello, senza arma ed eco. 400 se il livello non esiste con quel grado di ascensione, 404 se l'identificativo non esiste.")
    public ApiResponse<StatValues> getCharacterStats(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id,
            @Parameter(description = "Livello, da 1 a 90", example = "78") @RequestParam int level,
            @Parameter(description = "Grado di ascensione, da 0 a 6", example = "5") @RequestParam int rank) {
        return ApiResponse.success(catalogService.getCharacterStats(id, level, rank));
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
                catalogService.getEquippedStats(id, level, rank, weaponId, weaponLevel, weaponRank));
    }

    @GetMapping("/weapons")
    @Operation(summary = "Elenco delle armi", description = "Dalle più rare, poi in ordine di nome.")
    public ApiResponse<List<WeaponSummaryResponse>> listWeapons() {
        return ApiResponse.success(catalogService.listWeapons());
    }

    @GetMapping("/weapons/{id}")
    @Operation(summary = "Dettaglio di un'arma", description = "L'arma con il testo dell'effetto per ogni affinamento. 404 se l'identificativo non esiste.")
    public ApiResponse<WeaponDetailResponse> getWeapon(
            @Parameter(description = "Identificativo dell'arma", example = "ages-of-harvest") @PathVariable String id) {
        return ApiResponse.success(catalogService.getWeapon(id));
    }

    @GetMapping("/weapons/{id}/stats")
    @Operation(summary = "Statistiche di un'arma a un livello", description = "ATK e statistica secondaria a un livello. 400 se il livello non esiste con quel grado di ascensione, 404 se l'identificativo non esiste.")
    public ApiResponse<WeaponStatValues> getWeaponStats(
            @Parameter(description = "Identificativo dell'arma", example = "ages-of-harvest") @PathVariable String id,
            @Parameter(description = "Livello, da 1 a 90 (70 per le armi da 1 e 2 stelle)", example = "78") @RequestParam int level,
            @Parameter(description = "Grado di ascensione, da 0 a 6", example = "5") @RequestParam int rank) {
        return ApiResponse.success(catalogService.getWeaponStats(id, level, rank));
    }

    @GetMapping("/sonatas")
    @Operation(summary = "Elenco dei set di eco", description = "I set (Sonata Effect) con i loro effetti, in ordine di nome.")
    public ApiResponse<List<SonataResponse>> listSonatas() {
        return ApiResponse.success(catalogService.listSonatas());
    }

    @GetMapping("/echoes")
    @Operation(summary = "Elenco degli eco", description = "Dal costo più alto, poi in ordine di nome, con i set a cui possono appartenere.")
    public ApiResponse<List<EchoSummaryResponse>> listEchoes() {
        return ApiResponse.success(catalogService.listEchoes());
    }

    @GetMapping("/echoes/{id}")
    @Operation(summary = "Dettaglio di un eco", description = "L'eco con il testo dell'abilità per ogni rarità. 404 se l'identificativo non esiste.")
    public ApiResponse<EchoDetailResponse> getEcho(
            @Parameter(description = "Identificativo dell'eco", example = "hoochief") @PathVariable String id) {
        return ApiResponse.success(catalogService.getEcho(id));
    }

    @GetMapping("/materials")
    @Operation(summary = "Elenco dei materiali", description = "Tutti i materiali del catalogo.")
    public ApiResponse<List<MaterialResponse>> listMaterials() {
        return ApiResponse.success(catalogService.listMaterials());
    }

    @GetMapping("/farming-sources")
    @Operation(summary = "Fonti di farming", description = "Dove si ottengono i materiali, con il costo in Waveplate e i drop medi di ognuna delle 8 fasi SOL3 (sol3Phase); i valori stimati hanno estimated = true.")
    public ApiResponse<List<FarmingSourceResponse>> listFarmingSources() {
        return ApiResponse.success(catalogService.listFarmingSources());
    }
}
