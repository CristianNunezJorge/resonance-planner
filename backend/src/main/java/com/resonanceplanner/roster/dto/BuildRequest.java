package com.resonanceplanner.roster.dto;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.dto.SubstatValue;
import com.resonanceplanner.roster.BuildRules.SkillLevels;
import com.resonanceplanner.roster.EchoDetails;
import com.resonanceplanner.roster.EchoEntry;
import com.resonanceplanner.roster.OwnedEcho;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Chain, skills and echoes of a character of the roster (D145): they replace everything that was saved. An empty list
 * means that the user follows none. The levels are checked by BuildRules, which knows the numbers of the game.
 */
public record BuildRequest(
        @Schema(description = "Nodi attivi della catena di risonanza, da 0 a 6", example = "2")
        @NotNull(message = "Inserisci i nodi della catena.")
        @Min(value = 0, message = "I nodi della catena vanno da 0 a 6.")
        @Max(value = 6, message = "I nodi della catena vanno da 0 a 6.") Integer chainNodes,
        @Schema(description = "Le abilità che vuoi far crescere: quelle che non scrivi non entrano nel calcolo")
        @NotNull(message = "Inserisci le abilità, anche nessuna.")
        @Size(max = MAX_SKILLS, message = "Hai scritto troppe abilità.")
        List<@NotNull(message = "Questa abilità è vuota.") @Valid SkillProgressRequest> skills,
        @Schema(description = "Gli eco, al massimo cinque")
        @NotNull(message = "Inserisci gli eco, anche nessuno.")
        @Size(max = OwnedEcho.SLOTS, message = "Un personaggio ha al massimo 5 eco.")
        List<@NotNull(message = "Questo eco è vuoto.") @Valid EchoProgressRequest> echoes) {

    // More than the nodes of any character: a limit to the size of the request, not a rule of the game
    private static final int MAX_SKILLS = 30;

    public record SkillProgressRequest(
            @Schema(description = "Identificativo del nodo, da `/api/game/characters/{id}`", example = "jinhsi-normal-attack-1")
            @NotBlank(message = "Scegli un'abilità.") String skillId,
            @Schema(description = "Da 1 a 10 per le abilità principali; 0 = bloccata per le altre", example = "1")
            @NotNull(message = "Inserisci il livello attuale.") Integer currentLevel,
            @Schema(example = "6") @NotNull(message = "Inserisci il livello obiettivo.") Integer targetLevel) {}

    public record EchoProgressRequest(
            @Schema(description = "Il posto dell'eco, da 1 a 5", example = "1")
            @NotNull(message = "Inserisci il posto.") Integer slot,
            @Schema(description = "Da 2 a 5", example = "5") @NotNull(message = "Inserisci la rarità.") Integer rarity,
            @Schema(description = "Da 0 al massimo della rarità: 10, 15, 20 o 25", example = "0")
            @NotNull(message = "Inserisci il livello attuale.") Integer currentLevel,
            @Schema(example = "25") @NotNull(message = "Inserisci il livello obiettivo.") Integer targetLevel,
            @Schema(description = "Quale eco è, da `/api/game/echoes`: facoltativo, come tutto quello che segue",
                    nullable = true, example = "jue") String echoId,
            @Schema(description = "Uno dei set dell'eco", nullable = true, example = "celestial-light")
            String sonataId,
            @Schema(description = "Una statistica principale del costo dell'eco, da `/api/game/echo-stats`",
                    nullable = true, example = "CRIT_RATE") Stat mainStat,
            @Schema(description = "Le secondarie, una ogni 5 livelli di quello attuale", nullable = true)
            @Size(max = SubstatValue.MAX_SUBSTATS, message = "Un eco ha al massimo 5 statistiche secondarie.")
            List<@NotNull(message = "Questa statistica è vuota.") @Valid SubstatValue> substats) {

        EchoEntry toEntry() {
            return new EchoEntry(new EchoGoal(slot, rarity, currentLevel, targetLevel),
                    new EchoDetails(echoId, sonataId, mainStat,
                            substats == null ? List.of() : SubstatValue.toBonuses(substats)));
        }
    }

    public List<SkillLevels> skillLevels() {
        return skills.stream()
                .map(skill -> new SkillLevels(skill.skillId(), skill.currentLevel(), skill.targetLevel()))
                .toList();
    }

    public List<EchoEntry> echoEntries() {
        return echoes.stream().map(EchoProgressRequest::toEntry).toList();
    }
}
