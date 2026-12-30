package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.EchoBuild;
import com.resonanceplanner.catalog.Stat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** An echo with its stats, to know how much they are worth (D156). Nothing is saved. */
public record EchoStatsRequest(
        @Schema(example = "jue") @NotBlank(message = "Scegli un eco.") String echoId,
        @Schema(description = "Da 2 a 5, tra quelle dell'eco", example = "5")
        @NotNull(message = "Inserisci la rarità.") Integer rarity,
        @Schema(description = "Da 0 al massimo della rarità", example = "25")
        @NotNull(message = "Inserisci il livello.") Integer level,
        @Schema(description = "La statistica principale, tra quelle del costo dell'eco", nullable = true,
                example = "CRIT_RATE") Stat mainStat,
        @Schema(description = "Le statistiche secondarie, una ogni 5 livelli")
        @NotNull(message = "Inserisci le statistiche secondarie, anche nessuna.")
        @Size(max = SubstatValue.MAX_SUBSTATS, message = "Un eco ha al massimo 5 statistiche secondarie.")
        List<@NotNull(message = "Questa statistica è vuota.") @Valid SubstatValue> substats) {

    public EchoBuild toBuild() {
        return new EchoBuild(rarity, level, mainStat, SubstatValue.toBonuses(substats));
    }
}
