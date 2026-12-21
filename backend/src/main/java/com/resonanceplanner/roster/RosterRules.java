package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.common.error.FieldValidationException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Which pairs of level and ascension rank exist in the game (D34, D104), with no database. Rank r allows the levels
 * from the cap of the previous rank (1 for rank 0) to the cap of its own: rank 0 is levels 1-20, rank 1 is 20-40
 * and the last one, rank 6, is 80-90. The goal cannot be lower than the present. When the user has written a Union
 * Level, no rank, present or goal, can ask for a higher one (D145). Caps and Union Levels come from game-rules.json.
 * The weapons follow the same rules up to the maximum level of their rarity, with no Union Level.
 */
@Component
public class RosterRules {

    private static final String LOWER_GOAL = "L'obiettivo non può essere più basso della situazione attuale.";

    private final GameRules gameRules;
    private final Caps characterCaps;

    public RosterRules(GameRules gameRules) {
        this.gameRules = gameRules;
        this.characterCaps = new Caps(gameRules.ascensionLevels(), gameRules.maxLevel());
    }

    /**
     * Every wrong field with its message, in the order of the form: empty if the progress is possible. A side with a
     * rank that does not exist, or that the Union Level does not allow, is not judged by level, and a goal is not
     * compared with a present that is wrong. A null Union Level (never written) limits nothing.
     */
    public Map<String, String> problems(Progress progress, Integer unionLevel) {
        return problems(progress, characterCaps, unionLevel);
    }

    /** The same for a weapon of this rarity (D145): the wiki names no Union Level for the weapons. */
    public Map<String, String> weaponProblems(Progress progress, int rarity) {
        int maxLevel = gameRules.maxLevel(ExpTrack.WEAPON, rarity);
        List<Integer> caps = gameRules.ascensionLevels().stream().filter(level -> level < maxLevel).toList();
        return problems(progress, new Caps(caps, maxLevel), null);
    }

    private Map<String, String> problems(Progress progress, Caps caps, Integer unionLevel) {
        Map<String, String> problems = new LinkedHashMap<>();
        boolean currentOk = checkSide(problems, "current", progress.currentLevel(), progress.currentRank(), caps,
                unionLevel);
        boolean targetOk = checkSide(problems, "target", progress.targetLevel(), progress.targetRank(), caps,
                unionLevel);
        if (currentOk && targetOk) {
            checkGoalIsNotLower(problems, progress);
        }
        return problems;
    }

    /** Refuses a progress that does not exist, naming every wrong field in one answer. */
    public void requireValid(Progress progress, Integer unionLevel) {
        Map<String, String> problems = problems(progress, unionLevel);
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
    }

    // Returns true when the side is possible; otherwise it records the problem under the field that is wrong
    private boolean checkSide(Map<String, String> problems, String side, int level, int rank, Caps caps,
            Integer unionLevel) {
        int highestRank = caps.highestRank();
        if (rank < 0 || rank > highestRank) {
            problems.put(side + "Rank", "Il grado va da 0 a " + highestRank + ".");
            return false;
        }
        if (unionLevel != null && rank > gameRules.highestRank(unionLevel)) {
            problems.put(side + "Rank", "Il grado " + rank + " chiede il livello Union " + gameRules.minUnionLevel(rank)
                    + ": nel profilo hai il " + unionLevel + ".");
            return false;
        }
        int lowest = caps.lowestLevel(rank);
        int highest = caps.highestLevel(rank);
        if (level < lowest || level > highest) {
            problems.put(side + "Level", describeLevels(rank, lowest, highest));
            return false;
        }
        return true;
    }

    private void checkGoalIsNotLower(Map<String, String> problems, Progress progress) {
        if (progress.targetRank() < progress.currentRank()) {
            problems.put("targetRank", LOWER_GOAL);
        } else if (progress.targetRank() == progress.currentRank() && progress.targetLevel() < progress.currentLevel()) {
            problems.put("targetLevel", LOWER_GOAL);
        }
    }

    private static String describeLevels(int rank, int lowest, int highest) {
        if (lowest == highest) {
            return "Con il grado " + rank + " il livello è " + lowest + ".";
        }
        return "Con il grado " + rank + " il livello va da " + lowest + " a " + highest + ".";
    }

    /** The level where each ascension happens and the maximum level. */
    private record Caps(List<Integer> ascensionLevels, int maxLevel) {

        int highestRank() {
            return ascensionLevels.size();
        }

        // The levels before the first ascension start from 1; after an ascension, from the cap that was just reached
        int lowestLevel(int rank) {
            return rank == 0 ? 1 : ascensionLevels.get(rank - 1);
        }

        // The last rank goes up to the maximum level
        int highestLevel(int rank) {
            return rank < ascensionLevels.size() ? ascensionLevels.get(rank) : maxLevel;
        }
    }
}
