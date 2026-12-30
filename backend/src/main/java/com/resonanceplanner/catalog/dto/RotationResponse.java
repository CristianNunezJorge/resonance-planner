package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.BuildStats;
import com.resonanceplanner.catalog.RotationDamage;
import com.resonanceplanner.catalog.RotationDamage.MoveShare;
import com.resonanceplanner.catalog.RotationDamage.PhaseDamage;
import com.resonanceplanner.catalog.RotationDamage.PhaseMove;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.util.List;

/** How much damage a rotation does, on average between normal and critical hits (D156). */
public record RotationResponse(
        @Schema(example = "1204310") long total,
        @Schema(description = "null se la rotazione non ha una durata", nullable = true, example = "60215")
        Long perSecond,
        List<PhaseResponse> phases,
        @Schema(description = "Ogni mossa una volta sola, con quanto fa in tutta la rotazione")
        List<MoveShareResponse> moves) {

    public record PhaseResponse(
            @Schema(example = "402100") long total,
            @Schema(description = "Le statistiche con gli effetti accesi in questa fase") EquippedStatValues stats,
            @Schema(description = "I bonus con gli effetti accesi in questa fase") List<StatValue> bonuses,
            List<PhaseMoveResponse> moves) {

        static PhaseResponse from(PhaseDamage phase) {
            return new PhaseResponse(phase.total(), EquippedStatValues.from(phase.stats()),
                    bonusesOf(phase.stats()), phase.moves().stream().map(PhaseMoveResponse::from).toList());
        }
    }

    public record PhaseMoveResponse(
            @Schema(example = "1") String moveId,
            @Schema(example = "2") int times,
            @Schema(description = "La media di una volta, con gli effetti di questa fase", example = "28956")
            long average,
            @Schema(example = "57912") long total) {

        static PhaseMoveResponse from(PhaseMove move) {
            return new PhaseMoveResponse(move.moveId(), move.times(), move.average(), move.total());
        }
    }

    public record MoveShareResponse(
            @Schema(example = "1") String moveId,
            @Schema(example = "4") int times,
            @Schema(example = "115824") long total,
            @Schema(description = "Quanta parte del totale, in percentuale", example = "9.6") BigDecimal share) {

        static MoveShareResponse from(MoveShare move) {
            return new MoveShareResponse(move.moveId(), move.times(), move.total(), move.share());
        }
    }

    static RotationResponse from(RotationDamage rotation) {
        return new RotationResponse(rotation.total(), rotation.perSecond(),
                rotation.phases().stream().map(PhaseResponse::from).toList(),
                rotation.moves().stream().map(MoveShareResponse::from).toList());
    }

    static List<StatValue> bonusesOf(BuildStats stats) {
        return stats.bonuses().entrySet().stream()
                .map(bonus -> StatValue.from(new StatBonus(bonus.getKey(), bonus.getValue())))
                .toList();
    }
}
