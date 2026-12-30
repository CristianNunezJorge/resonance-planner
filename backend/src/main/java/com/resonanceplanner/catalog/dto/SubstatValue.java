package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

/** A substat of an echo, in the requests and in the answers (D156). */
public record SubstatValue(
        @Schema(example = "CRIT_DMG") @NotNull(message = "Scegli la statistica secondaria.") Stat stat,
        @Schema(description = "Uno dei valori di `/api/game/echo-stats`: in percentuale, in punti per HP, ATK e DEF",
                example = "17.4")
        @NotNull(message = "Scegli il valore della statistica secondaria.") BigDecimal value) {

    /** The most an echo can have: a limit to the size of a request. */
    public static final int MAX_SUBSTATS = 5;

    public static List<StatBonus> toBonuses(List<SubstatValue> substats) {
        return substats.stream().map(substat -> new StatBonus(substat.stat(), substat.value())).toList();
    }

    public static SubstatValue from(StatBonus bonus) {
        return new SubstatValue(bonus.stat(), bonus.value());
    }
}
