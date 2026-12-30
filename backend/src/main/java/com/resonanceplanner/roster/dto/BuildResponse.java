package com.resonanceplanner.roster.dto;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.SubstatValue;
import com.resonanceplanner.roster.BuildRules.SkillLevels;
import com.resonanceplanner.roster.EchoDetails;
import com.resonanceplanner.roster.EchoEntry;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

/** Chain, skills and echoes of a character of the roster; names and texts are in the public catalog. */
public record BuildResponse(
        @Schema(example = "jinhsi") String characterId,
        @Schema(description = "Nodi attivi della catena di risonanza", example = "2") int chainNodes,
        @Schema(description = "Le statistiche di base al livello di adesso, senza arma ed eco", nullable = true,
                types = {"object", "null"}) StatValues stats,
        List<SkillProgress> skills,
        List<EchoProgress> echoes) {

    public record SkillProgress(
            @Schema(example = "jinhsi-normal-attack-1") String skillId,
            @Schema(example = "1") int currentLevel,
            @Schema(example = "6") int targetLevel) {}

    public record EchoProgress(
            @Schema(example = "1") int slot,
            @Schema(example = "5") int rarity,
            @Schema(example = "0") int currentLevel,
            @Schema(example = "25") int targetLevel,
            @Schema(description = "null se non hai scritto quale eco è", nullable = true, example = "jue")
            String echoId,
            @Schema(nullable = true, example = "celestial-light") String sonataId,
            @Schema(nullable = true, example = "CRIT_RATE") Stat mainStat,
            List<SubstatValue> substats) {

        static EchoProgress from(EchoEntry entry) {
            EchoGoal goal = entry.goal();
            EchoDetails details = entry.details();
            return new EchoProgress(goal.slot(), goal.rarity(), goal.currentLevel(), goal.targetLevel(),
                    details.echoId(), details.sonataId(), details.mainStat(),
                    details.substats().stream().map(SubstatValue::from).toList());
        }
    }

    public static BuildResponse of(String characterId, int chainNodes, StatValues stats,
            List<SkillLevels> skills, List<EchoEntry> echoes) {
        return new BuildResponse(characterId, chainNodes, stats,
                skills.stream()
                        .map(skill -> new SkillProgress(skill.skillId(), skill.currentLevel(), skill.targetLevel()))
                        .toList(),
                echoes.stream().map(EchoProgress::from).toList());
    }
}
