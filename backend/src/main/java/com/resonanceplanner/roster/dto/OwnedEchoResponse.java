package com.resonanceplanner.roster.dto;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.dto.SubstatValue;
import com.resonanceplanner.roster.EchoDetails;
import com.resonanceplanner.roster.EchoEntry;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** An echo of the user with its character, to choose it in a comparison (D156). */
public record OwnedEchoResponse(
        @Schema(example = "jinhsi") String characterId,
        @Schema(example = "1") int slot,
        @Schema(example = "jue") String echoId,
        @Schema(nullable = true, example = "celestial-light") String sonataId,
        @Schema(example = "5") int rarity,
        @Schema(description = "Il livello di adesso", example = "25") int level,
        @Schema(nullable = true, example = "CRIT_RATE") Stat mainStat,
        List<SubstatValue> substats) {

    public static OwnedEchoResponse of(String characterId, EchoEntry entry) {
        EchoDetails details = entry.details();
        return new OwnedEchoResponse(characterId, entry.goal().slot(), details.echoId(), details.sonataId(),
                entry.goal().rarity(), entry.goal().currentLevel(), details.mainStat(),
                details.substats().stream().map(SubstatValue::from).toList());
    }
}
