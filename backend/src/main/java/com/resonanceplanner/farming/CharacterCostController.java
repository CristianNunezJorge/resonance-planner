package com.resonanceplanner.farming;

import com.resonanceplanner.common.api.ApiResponse;
import com.resonanceplanner.farming.dto.CharacterCostResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/** The whole cost of a character, readable without login like the rest of the catalog (D49, D154). */
@RestController
@Tag(name = "Catalogo")
public class CharacterCostController {

    private final CharacterCostService characterCostService;

    public CharacterCostController(CharacterCostService characterCostService) {
        this.characterCostService = characterCostService;
    }

    @GetMapping("/api/game/characters/{id}/cost")
    @Operation(summary = "Costo totale di un personaggio", description = "I materiali, i crediti e l'EXP per portare un personaggio dal livello 1 al massimo, con tutte le ascensioni e tutte le abilità al massimo: il totale e le due parti. 404 se l'identificativo non esiste.")
    public ApiResponse<CharacterCostResponse> cost(
            @Parameter(description = "Identificativo del personaggio", example = "jinhsi") @PathVariable String id) {
        return ApiResponse.success(characterCostService.costOf(id));
    }
}
