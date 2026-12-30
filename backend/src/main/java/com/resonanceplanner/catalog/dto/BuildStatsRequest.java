package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.EchoBuild;
import com.resonanceplanner.catalog.Stat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * What a character wears and unlocked, to know its stats (D156). Nothing is saved. What is optional and missing does
 * not count.
 */
public record BuildStatsRequest(
        @Schema(description = "Livello del personaggio", example = "90")
        @NotNull(message = LEVEL_MISSING) Integer level,
        @Schema(description = "Grado di ascensione del personaggio", example = "6")
        @NotNull(message = RANK_MISSING) Integer rank,
        @Schema(description = "null = senza arma", nullable = true, types = {"object", "null"})
        @Valid WornWeapon weapon,
        @Schema(description = "Gli eco, al massimo cinque e con costo totale 12")
        @NotNull(message = ECHOES_MISSING) @Size(max = MAX_ECHOES, message = TOO_MANY_ECHOES)
        List<@NotNull(message = "Questo eco è vuoto.") @Valid WornEcho> echoes,
        @Schema(description = "I livelli delle abilità: contano le Inherent Skill e i bonus alle statistiche. "
                + "null = nessuna", nullable = true)
        @Size(max = MAX_SKILLS, message = TOO_MANY_SKILLS)
        List<@NotNull(message = "Questa abilità è vuota.") @Valid SkillLevel> skills,
        @Schema(description = "I nodi attivi della catena, da 0 a 6. null = nessuno", nullable = true, example = "2")
        @Min(value = 0, message = CHAIN_RANGE) @Max(value = MAX_CHAIN_NODES, message = CHAIN_RANGE)
        Integer chainNodes,
        @Schema(description = "Il nemico, per calcolare i danni delle mosse. null = senza danni", nullable = true,
                types = {"object", "null"})
        @Valid EnemyTarget enemy,
        @Schema(description = "Le mosse da sommare contro il nemico. null o senza mosse = ogni mossa di danno una "
                + "volta", nullable = true, types = {"object", "null"})
        @Valid RotationRequest rotation,
        @Schema(description = "Gli altri due della squadra: quello che danno al personaggio si può accendere nella "
                + "rotazione. Vuoto = una squadra di uno solo; null = non è in una squadra", nullable = true)
        @Size(max = MAX_COMPANIONS, message = "Un personaggio ha al massimo 2 compagni.")
        List<@NotNull(message = "Questo compagno è vuoto.") @Valid CompanionRequest> companions)
        implements EquippedBuild {

    private static final int MAX_COMPANIONS = 2;
    private static final int MAX_REFINEMENT = 5;
    private static final String REFINEMENT_RANGE = "L'affinamento va da 1 a 5.";
    private static final int MAX_ENEMY_LEVEL = 150;
    private static final int MAX_RESISTANCE = 100;
    private static final String ENEMY_LEVEL_RANGE = "Il livello del nemico va da 1 a 150.";
    private static final String RESISTANCE_RANGE = "La resistenza va da -100 a 100.";
    private static final String SLOT_RANGE = "Il posto va da 1 a 5.";

    public BuildStatsRequest {
        skills = skills == null ? List.of() : skills;
        chainNodes = chainNodes == null ? 0 : chainNodes;
    }

    public record WornWeapon(
            @Schema(example = "ages-of-harvest") @NotBlank(message = "Scegli un'arma.") String weaponId,
            @Schema(example = "90") @NotNull(message = "Inserisci il livello dell'arma.") Integer level,
            @Schema(example = "6") @NotNull(message = "Inserisci il grado dell'arma.") Integer rank,
            @Schema(description = "Da 1 a 5; null = l'effetto dell'arma non conta", nullable = true, example = "1")
            @Min(value = 1, message = REFINEMENT_RANGE) @Max(value = MAX_REFINEMENT, message = REFINEMENT_RANGE)
            Integer refinement) {}

    public record WornEcho(
            @Schema(description = "Da 1 a 5: il primo è quello principale; null = in un posto qualunque",
                    nullable = true, example = "1")
            @Min(value = 1, message = SLOT_RANGE) @Max(value = MAX_ECHOES, message = SLOT_RANGE) Integer slot,
            @Schema(example = "jue") @NotBlank(message = "Scegli un eco.") String echoId,
            @Schema(description = "Il set, tra quelli dell'eco; null = non conta per nessun set", nullable = true,
                    example = "celestial-light") String sonataId,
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

    public record SkillLevel(
            @Schema(example = "jinhsi-inherent-skill-1") @NotBlank(message = "Scegli un'abilità.") String skillId,
            @Schema(description = "0 = da sbloccare", example = "1")
            @NotNull(message = "Inserisci il livello dell'abilità.") Integer level) {}

    public record EnemyTarget(
            @Schema(description = "Da 1 a 150", example = "90")
            @NotNull(message = "Inserisci il livello del nemico.")
            @Min(value = 1, message = ENEMY_LEVEL_RANGE) @Max(value = MAX_ENEMY_LEVEL, message = ENEMY_LEVEL_RANGE)
            Integer level,
            @Schema(description = "La resistenza all'elemento, in percentuale: di solito 10, sotto zero se qualcosa "
                    + "l'ha abbassata", example = "10")
            @NotNull(message = "Inserisci la resistenza del nemico.")
            @Min(value = -MAX_RESISTANCE, message = RESISTANCE_RANGE)
            @Max(value = MAX_RESISTANCE, message = RESISTANCE_RANGE)
            Integer resistance) {}
}
