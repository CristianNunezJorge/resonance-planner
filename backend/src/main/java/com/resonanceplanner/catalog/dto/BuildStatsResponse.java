package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.AvailableEffect;
import com.resonanceplanner.catalog.BonusSource;
import com.resonanceplanner.catalog.BuildStats;
import com.resonanceplanner.catalog.CountedBonus;
import com.resonanceplanner.catalog.MoveDamage;
import com.resonanceplanner.catalog.Sonata;
import com.resonanceplanner.catalog.RotationDamage;
import com.resonanceplanner.catalog.dto.SonataResponse.SonataEffectResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** The stats of a character with what it wears and unlocked, and which bonuses are in them (D156). */
public record BuildStatsResponse(
        EquippedStatValues stats,
        @Schema(description = "Bonus alle cure e ai danni, solo quelli che ci sono") List<StatValue> bonuses,
        @Schema(description = "I bonus sempre attivi già contati, oltre alle statistiche di arma ed eco")
        List<CountedBonusResponse> counted,
        @Schema(description = "I set degli eco") List<WornSonataResponse> sonatas,
        @Schema(description = "I danni, le cure e gli scudi delle mosse contro il nemico, senza effetti accesi; null "
                + "se non c'è un nemico", nullable = true) List<MoveDamageResponse> damage,
        @Schema(description = "Il danno di tutta la rotazione; null se non c'è un nemico", nullable = true,
                types = {"object", "null"}) RotationResponse rotation,
        @Schema(description = "Gli effetti con una condizione che si possono accendere nella rotazione, anche quelli "
                + "dei compagni, più quelli sempre attivi di alcune mosse; null se non c'è un nemico", nullable = true)
        List<EffectResponse> effects) {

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

    /** What the character does against an enemy, with the effects that it can switch on. */
    public record Fight(List<MoveDamage> damage, RotationDamage rotation, List<AvailableEffect> effects) {}

    /** The fight is empty when nobody asked for it. */
    public static BuildStatsResponse of(BuildStats stats, List<CountedBonus> counted, Map<Sonata, Integer> sonatas,
            Optional<Fight> fight) {
        return new BuildStatsResponse(EquippedStatValues.from(stats), RotationResponse.bonusesOf(stats),
                counted.stream().map(CountedBonusResponse::from).toList(),
                sonatas.entrySet().stream()
                        .map(sonata -> WornSonataResponse.of(sonata.getKey(), sonata.getValue()))
                        .toList(),
                fight.map(item -> item.damage().stream().map(MoveDamageResponse::from).toList()).orElse(null),
                fight.map(item -> RotationResponse.from(item.rotation())).orElse(null),
                fight.map(item -> EffectResponse.from(item.effects())).orElse(null));
    }
}
