package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoClass;
import com.resonanceplanner.catalog.EchoSkill;
import com.resonanceplanner.catalog.EchoStatCalculator;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** An echo with the text of its skill for each rarity (D145). */
public record EchoDetailResponse(
        @Schema(example = "hoochief") String id,
        @Schema(example = "Hoochief") String name,
        @Schema(description = "1, 3 o 4", example = "3") Integer cost,
        @Schema(example = "ELITE") EchoClass echoClass,
        @Schema(description = "La rarità più bassa che può avere", example = "2") Integer minRarity,
        @Schema(description = "La rarità più alta che può avere", example = "5") Integer maxRarity,
        @Schema(description = "null se l'eco non ha un'icona", nullable = true,
                example = "echoes/hoochief.webp") String icon,
        List<SonataRefResponse> sonatas,
        @Schema(description = "Il testo dell'abilità per ogni rarità. Una rarità manca, o l'elenco è vuoto, se il testo "
                + "non è ancora disponibile") List<EchoSkillResponse> skills,
        StatsResponse stats) {

    /** The stats that the echo can have at its highest rarity and level (D156). */
    public record StatsResponse(
            @Schema(example = "25") int level,
            @Schema(description = "La statistica principale è una di queste") List<StatValue> mainStats,
            @Schema(description = "La seconda, sempre la stessa") StatValue secondStat) {

        static StatsResponse of(Echo echo, int maxLevel, EchoStatCalculator calculator) {
            int rarity = echo.getMaxRarity();
            return new StatsResponse(maxLevel,
                    calculator.mainStatsOf(echo, rarity, maxLevel).stream().map(StatValue::from).toList(),
                    StatValue.from(calculator.secondOf(echo, rarity, maxLevel)));
        }
    }

    public record EchoSkillResponse(
            @Schema(example = "5") Integer rarity,
            @Schema(example = "Transform into Hoochief and smack the enemies, dealing 268.20% Aero DMG.")
            String description) {

        static EchoSkillResponse from(EchoSkill skill) {
            return new EchoSkillResponse(skill.getRarity(), skill.getDescription());
        }
    }

    public static EchoDetailResponse from(Echo echo, int maxLevel, EchoStatCalculator calculator) {
        return new EchoDetailResponse(echo.getId(), echo.getName(), echo.getCost(), echo.getEchoClass(),
                echo.getMinRarity(), echo.getMaxRarity(), echo.getIcon(), SonataRefResponse.listOf(echo),
                echo.getSkills().stream().map(EchoSkillResponse::from).toList(),
                StatsResponse.of(echo, maxLevel, calculator));
    }
}
