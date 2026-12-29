package com.resonanceplanner.agent.tools;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.resonanceplanner.event.dto.EventResponse;
import com.resonanceplanner.farming.dto.CharacterRequirementsResponse;
import com.resonanceplanner.farming.dto.FarmingPlanResponse;
import com.resonanceplanner.farming.dto.FarmingPlanResponse.MaterialNeed;
import com.resonanceplanner.farming.dto.FarmingPlanResponse.SourceRuns;
import com.resonanceplanner.farming.dto.FarmingPlanResponse.Totals;
import com.resonanceplanner.planner.ScheduleDraft;
import com.resonanceplanner.planner.ScheduleDraft.Coverage;
import com.resonanceplanner.planner.ScheduleDraft.DayPlan;
import com.resonanceplanner.planning.dto.TaskResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * What the tools give back to the model (D127). Only what the model needs: never the email or other data of the
 * profile, and the moments in Italian time (D41), like the date of today in the message of the user (D58).
 */
final class ToolResults {

    private ToolResults() {}

    private static final String WHOLE_INVENTORY = "Il calcolo conta tutto l'inventario per questo personaggio.";
    private static final String NOTHING_MISSING = "Non manca niente: i materiali per gli obiettivi ci sono già.";
    private static final String NO_GOALS = "Nessun materiale serve: il roster è vuoto o non ha obiettivi sopra i "
            + "livelli attuali.";
    private static final String NO_ESTIMATED_DAYS = "I giorni stimati mancano, perché dipendono dal tempo di gioco.";

    /**
     * {@code unionLevel}, {@code waveplates} and {@code playTimeMinutes} are null when not saved yet; {@code notes} say
     * what then counts.
     */
    record PlayerStatus(Integer unionLevel, List<RosterCharacter> roster,
            @JsonInclude(JsonInclude.Include.NON_EMPTY) List<WeaponStatus> weaponsWithoutCharacter,
            Waveplates waveplates, Integer playTimeMinutes, List<String> notes) {}

    /**
     * Weapon, skills and echoes are left out when there are none, and {@code notEntered} names them. {@code
     * passivesAndBonusesToUnlock} counts the inherent skills and the steps of the stat bonuses still to unlock.
     */
    record RosterCharacter(String characterId, String name, int currentLevel, int currentRank, int targetLevel,
            int targetRank, int chainNodes, @JsonInclude(JsonInclude.Include.NON_NULL) WeaponStatus weapon,
            @JsonInclude(JsonInclude.Include.NON_EMPTY) List<String> skills,
            int passivesAndBonusesToUnlock, @JsonInclude(JsonInclude.Include.NON_EMPTY) List<String> echoes,
            @JsonInclude(JsonInclude.Include.NON_EMPTY) List<String> notEntered) {}

    record WeaponStatus(String name, int refinement, int currentLevel, int currentRank, int targetLevel,
            int targetRank) {}

    /** What is missing for a character, or for the whole roster (D112, D149): only the lines with something missing. */
    record MissingMaterials(@JsonInclude(JsonInclude.Include.NON_NULL) String characterId,
            @JsonInclude(JsonInclude.Include.NON_NULL) Integer completionPercent, List<MissingMaterial> materials,
            List<Runs> runs, Totals totals, boolean containsEstimates, List<String> notes) {

        static MissingMaterials of(CharacterRequirementsResponse need, List<String> assumptions) {
            return of(need.characterId(), need.completionPercent(), need.materials(), need.sources(), need.totals(),
                    need.containsEstimates(), assumptions);
        }

        static MissingMaterials of(FarmingPlanResponse need, List<String> assumptions) {
            return of(null, null, need.materials(), need.sources(), need.totals(), need.containsEstimates(),
                    assumptions);
        }

        private static MissingMaterials of(String characterId, Integer completionPercent, List<MaterialNeed> materials,
                List<SourceRuns> sources, Totals totals, boolean containsEstimates, List<String> assumptions) {
            List<MissingMaterial> missing = materials.stream()
                    .filter(line -> line.missing() > 0)
                    .map(line -> new MissingMaterial(line.name(), line.missing(), line.required()))
                    .toList();
            List<Runs> runs = sources.stream()
                    .map(line -> new Runs(line.name(), line.runs(), line.waveplates(), line.minutes()))
                    .toList();
            List<String> notes = new ArrayList<>();
            if (characterId != null) {
                notes.add(WHOLE_INVENTORY);
            }
            if (materials.isEmpty()) {
                notes.add(NO_GOALS);
            } else if (missing.isEmpty()) {
                notes.add(NOTHING_MISSING);
            } else {
                notes.addAll(assumptions);
                if (totals.estimatedDays() == null) {
                    notes.add(NO_ESTIMATED_DAYS);
                }
            }
            return new MissingMaterials(characterId, completionPercent, missing, runs, totals, containsEstimates, notes);
        }
    }

    record MissingMaterial(String name, long missing, long required) {}

    record Runs(String source, long runs, long waveplates, long minutes) {}

    /** The moments are ISO texts with the Italian offset, for example 2026-10-17T22:00:00+02:00. */
    record Waveplates(int value, int max, String fullAt, int crystals, int crystalsMax, String crystalsFullAt) {}

    /**
     * The draft for the model. A big roster misses more than a hundred materials and a plan touches a few of them: the
     * others are counted, with the first names, instead of a long list of zeros (D149).
     */
    record Plan(List<String> characterPriority, List<DayPlan> days, List<Coverage> coverage, int materialsNotCovered,
            @JsonInclude(JsonInclude.Include.NON_EMPTY) List<String> firstNotCovered, boolean complete,
            boolean containsEstimates, List<String> warnings) {

        private static final int MAX_NAMES = 10;

        static Plan of(ScheduleDraft draft) {
            List<Coverage> covered = draft.coverage().stream().filter(line -> line.covered() > 0).toList();
            List<String> notCovered = draft.coverage().stream()
                    .filter(line -> line.covered() == 0)
                    .map(Coverage::name)
                    .toList();
            return new Plan(draft.characterPriority(), draft.days(), covered, notCovered.size(),
                    notCovered.stream().limit(MAX_NAMES).toList(), draft.complete(), draft.containsEstimates(),
                    draft.warnings());
        }
    }

    record Events(List<EventResponse> events) {}

    /** The calendar without its events, which have their own tool; the pending proposal without its tasks. */
    record Calendar(List<TaskResponse> tasks, PendingProposal pendingProposal, boolean planOutdated) {}

    record PendingProposal(Long id, String summary) {}

    record ProposalSaved(Long proposalId, int tasks, String message) {}

    /** A tool that could not run: the message, and the message of every wrong parameter (D61). */
    record Failure(String error, @JsonInclude(JsonInclude.Include.NON_EMPTY) Map<String, String> fields) {}
}
