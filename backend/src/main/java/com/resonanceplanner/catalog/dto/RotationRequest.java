package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.DamageModifier;
import com.resonanceplanner.catalog.ModifierKind;
import com.resonanceplanner.catalog.Rotation;
import com.resonanceplanner.catalog.Rotation.Phase;
import com.resonanceplanner.catalog.Rotation.RepeatedMove;
import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** The moves of a character in the order they are done, in phases with their own effects on (D156). */
public record RotationRequest(
        @Schema(description = "Da 1 a 8: in ognuna ci sono le sue mosse e i suoi effetti accesi")
        @NotNull(message = "Inserisci le fasi della rotazione.")
        @Size(min = 1, max = MAX_PHASES, message = "Una rotazione ha da 1 a 8 fasi.")
        List<@NotNull(message = "Questa fase è vuota.") @Valid PhaseRequest> phases,
        @Schema(description = "Quanto dura, da 1 a 600 secondi; null = senza danni al secondo", nullable = true,
                example = "20")
        @Min(value = 1, message = SECONDS_RANGE) @Max(value = MAX_SECONDS, message = SECONDS_RANGE)
        Integer seconds) {

    private static final int MAX_PHASES = 8;
    // A character has at most about 45 effects, 25 of its own and 20 of its companions. All together the moves and the
    // effects must stay under max-token-count of application.yml
    private static final int MAX_MOVES = 40;
    private static final int MAX_EFFECTS = 50;
    private static final int MAX_BONUSES = 10;
    private static final int MAX_TIMES = 99;
    private static final int MAX_STACKS = 999;
    private static final int MAX_SECONDS = 600;
    private static final String SECONDS_RANGE = "La durata va da 1 a 600 secondi.";
    private static final String TIMES_RANGE = "Una mossa si può ripetere da 1 a 99 volte.";
    private static final String STACKS_RANGE = "I livelli di un effetto partono da 1.";
    private static final String HIGHEST_BONUS = "10000";

    public record PhaseRequest(
            @Schema(description = "Le mosse, nell'ordine in cui si fanno")
            @NotNull(message = "Inserisci le mosse, anche nessuna.")
            @Size(max = MAX_MOVES, message = "Una fase ha al massimo 40 mosse.")
            List<@NotNull(message = "Questa mossa è vuota.") @Valid MoveRequest> moves,
            @Schema(description = "Gli effetti con una condizione che sono accesi; null = nessuno", nullable = true)
            @Size(max = MAX_EFFECTS, message = "Questi effetti sono troppi.")
            List<@NotNull(message = "Questo effetto è vuoto.") @Valid EffectRequest> effects,
            @Schema(description = "I bonus scritti a mano; null = nessuno", nullable = true)
            @Size(max = MAX_BONUSES, message = "Una fase ha al massimo 10 bonus scritti da te.")
            List<@NotNull(message = "Questo bonus è vuoto.") @Valid BonusRequest> bonuses) {

        public PhaseRequest {
            effects = effects == null ? List.of() : effects;
            bonuses = bonuses == null ? List.of() : bonuses;
        }

        Phase toPhase() {
            Map<String, Integer> stacks = new LinkedHashMap<>();
            effects.forEach(effect -> stacks.put(effect.effectId(), effect.stacks()));
            return new Phase(moves.stream().map(move -> new RepeatedMove(move.moveId(), move.times())).toList(),
                    stacks,
                    bonuses.stream().filter(bonus -> bonus.kind() == ModifierKind.STAT)
                            .map(bonus -> new StatBonus(bonus.stat(), bonus.value())).toList(),
                    bonuses.stream().filter(bonus -> bonus.kind() != ModifierKind.STAT)
                            .map(bonus -> new DamageModifier(bonus.kind(), null, bonus.value())).toList());
        }
    }

    public record MoveRequest(
            @Schema(description = "L'identificativo della mossa nella risposta; quelle che il personaggio non ha non "
                    + "contano", example = "1")
            @NotBlank(message = "Scegli una mossa.") String moveId,
            @Schema(description = "Quante volte di seguito", example = "2")
            @NotNull(message = "Inserisci quante volte.")
            @Min(value = 1, message = TIMES_RANGE) @Max(value = MAX_TIMES, message = TIMES_RANGE) Integer times) {}

    public record EffectRequest(
            @Schema(description = "L'identificativo dell'effetto nella risposta; quelli che il personaggio non ha non "
                    + "contano", example = "weapon.ages-of-harvest.1")
            @NotBlank(message = "Scegli un effetto.") String effectId,
            @Schema(description = "Quante volte conta, al massimo quelle dell'effetto; null = una", nullable = true,
                    example = "1")
            @Min(value = 1, message = STACKS_RANGE) @Max(value = MAX_STACKS, message = STACKS_RANGE)
            Integer stacks) {

        public EffectRequest {
            stacks = Objects.requireNonNullElse(stacks, 1);
        }
    }

    public record BonusRequest(
            @Schema(description = "STAT, AMPLIFICATION, DEF_IGNORE o RES_REDUCTION", example = "STAT")
            @NotNull(message = "Scegli il tipo di bonus.") ModifierKind kind,
            @Schema(description = "La statistica che cresce, solo per STAT. ALL_ELEMENTS_DMG = tutti i danni",
                    nullable = true, example = "ATK_PERCENT") Stat stat,
            @Schema(description = "In percentuale, o in punti per HP, ATK e DEF", example = "20")
            // Without @Digits, "1e-999999999" would pass the limits and the sums would write all its zeros
            @NotNull(message = "Inserisci il valore.") @Positive(message = "Il valore deve essere più di 0.")
            @Digits(integer = 5, fraction = 2, message = "Il valore ha al massimo due decimali.")
            @DecimalMax(value = HIGHEST_BONUS, message = "Il valore può essere al massimo 10000.")
            BigDecimal value) {}

    /** The bonuses that cannot be written, by the path of their field: empty when everything is right. */
    public Map<String, String> problems() {
        Map<String, String> problems = new LinkedHashMap<>();
        for (int phase = 0; phase < phases.size(); phase++) {
            List<BonusRequest> bonuses = phases.get(phase).bonuses();
            for (int index = 0; index < bonuses.size(); index++) {
                BonusRequest bonus = bonuses.get(index);
                String prefix = "rotation.phases[" + phase + "].bonuses[" + index + "].";
                if (!bonus.kind().isWritable()) {
                    problems.put(prefix + "kind", "Questo tipo di bonus non si può scrivere.");
                } else if ((bonus.kind() == ModifierKind.STAT) != (bonus.stat() != null)) {
                    problems.put(prefix + "stat", "La statistica serve solo per un bonus alle statistiche.");
                }
            }
        }
        return problems;
    }

    public Rotation toRotation() {
        return new Rotation(phases.stream().map(PhaseRequest::toPhase).toList(), seconds);
    }
}
