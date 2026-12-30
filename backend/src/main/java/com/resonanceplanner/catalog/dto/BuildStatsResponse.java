package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.BonusSource;
import com.resonanceplanner.catalog.BuildStats;
import com.resonanceplanner.catalog.CountedBonus;
import com.resonanceplanner.catalog.Sonata;
import com.resonanceplanner.catalog.StatBonus;
import com.resonanceplanner.catalog.dto.SonataResponse.SonataEffectResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.Map;

/** The stats of a character with what it wears and unlocked, and which bonuses are in them (D156). */
public record BuildStatsResponse(
        EquippedStatValues stats,
        @Schema(description = "Bonus alle cure e ai danni, solo quelli che ci sono") List<StatValue> bonuses,
        @Schema(description = "I bonus sempre attivi già contati, oltre alle statistiche di arma ed eco")
        List<CountedBonusResponse> counted,
        @Schema(description = "I set degli eco") List<WornSonataResponse> sonatas) {

    public record CountedBonusResponse(
            @Schema(example = "INHERENT_SKILL") BonusSource source,
            @Schema(description = "null per i bonus alle statistiche delle abilità", nullable = true,
                    example = "Radiant Surge") String name,
            @Schema(description = "I pezzi del set o il numero del nodo della catena; null per gli altri",
                    nullable = true, example = "2") Integer number,
            List<StatValue> bonuses) {

        static CountedBonusResponse from(CountedBonus bonus) {
            return new CountedBonusResponse(bonus.source(), bonus.name(), bonus.number(),
                    bonus.bonuses().stream().map(StatValue::from).toList());
        }
    }

    public record WornSonataResponse(
            @Schema(example = "celestial-light") String id,
            @Schema(example = "Celestial Light") String name,
            @Schema(description = "null se il set non ha un'icona", nullable = true,
                    example = "sonatas/celestial-light.webp") String icon,
            @Schema(description = "Gli eco diversi di questo set: due uguali contano una volta sola", example = "5")
            int pieces,
            @Schema(description = "Solo gli effetti che questi eco attivano") List<SonataEffectResponse> effects) {

        static WornSonataResponse of(Sonata sonata, int pieces) {
            return new WornSonataResponse(sonata.getId(), sonata.getName(), sonata.getIcon(), pieces,
                    sonata.getEffects().stream()
                            .filter(effect -> effect.getPieces() <= pieces)
                            .map(SonataEffectResponse::from)
                            .toList());
        }
    }

    public static BuildStatsResponse of(BuildStats stats, List<CountedBonus> counted, Map<Sonata, Integer> sonatas) {
        return new BuildStatsResponse(EquippedStatValues.from(stats),
                stats.bonuses().entrySet().stream()
                        .map(bonus -> StatValue.from(new StatBonus(bonus.getKey(), bonus.getValue())))
                        .toList(),
                counted.stream().map(CountedBonusResponse::from).toList(),
                sonatas.entrySet().stream()
                        .map(sonata -> WornSonataResponse.of(sonata.getKey(), sonata.getValue()))
                        .toList());
    }
}
