package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoStatCalculator;
import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Which levels of skills and echoes exist in the game (D145), with no database. The level of a skill now is limited by
 * the rank of the character now, and its goal by the rank the character wants to reach.
 */
@Component
public class BuildRules {

    private static final String LOWER_GOAL = "L'obiettivo non può essere più basso della situazione attuale.";

    private final GameRules gameRules;
    private final EchoStatCalculator echoStatCalculator;

    public BuildRules(GameRules gameRules, EchoStatCalculator echoStatCalculator) {
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
    }

    /** Every wrong field of the skills with its message; {@code nodes} are those of the character, by id. */
    public Map<String, String> skillProblems(List<SkillLevels> skills, Map<String, CharacterSkill> nodes,
            Progress progress) {
        Map<String, String> problems = new LinkedHashMap<>();
        Set<String> found = new HashSet<>();
        for (int index = 0; index < skills.size(); index++) {
            SkillLevels skill = skills.get(index);
            String prefix = "skills[" + index + "].";
            CharacterSkill node = nodes.get(skill.skillId());
            UpgradeTrack track = node == null ? null : UpgradeTrack.of(node.getType());
            if (track == null) {
                problems.put(prefix + "skillId", node == null
                        ? "Questo personaggio non ha questa abilità."
                        : "Questa abilità non ha livelli.");
            } else if (!found.add(skill.skillId())) {
                problems.put(prefix + "skillId", "Questa abilità c'è due volte.");
            } else {
                checkSkill(problems, prefix, skill, node, progress);
            }
        }
        return problems;
    }

    private void checkSkill(Map<String, String> problems, String prefix, SkillLevels skill, CharacterSkill node,
            Progress progress) {
        boolean currentOk = checkSkillLevel(problems, prefix + "currentLevel", skill.currentLevel(), node,
                progress.currentRank());
        boolean targetOk = checkSkillLevel(problems, prefix + "targetLevel", skill.targetLevel(), node,
                progress.targetRank());
        if (currentOk && targetOk && skill.targetLevel() < skill.currentLevel()) {
            problems.put(prefix + "targetLevel", LOWER_GOAL);
        }
    }

    private boolean checkSkillLevel(Map<String, String> problems, String field, int level, CharacterSkill node,
            int rank) {
        int lowest = lowestLevel(node.getType());
        int highest = gameRules.skillMaxLevels().get(node.getType());
        if (level < lowest || level > highest) {
            problems.put(field, "Il livello va da " + lowest + " a " + highest + ".");
            return false;
        }
        int allowed = highestLevel(node.getType(), node.getPosition(), rank);
        if (level > allowed) {
            problems.put(field, "Con le ascensioni del personaggio questa abilità arriva al livello " + allowed + ".");
            return false;
        }
        return true;
    }

    /**
     * The skills already saved that new ranks of the character would not allow (D145): the message names the first one,
     * under the rank that is too low. Empty if they all fit.
     */
    public Map<String, String> rankProblems(List<SkillGoal> skills, Map<String, CharacterSkill> nodes,
            Progress progress) {
        Map<String, String> problems = new LinkedHashMap<>();
        for (SkillGoal skill : skills) {
            String name = nameOf(nodes.get(skill.skillId()));
            if (skill.currentLevel() > highestLevel(skill.type(), skill.position(), progress.currentRank())) {
                problems.putIfAbsent("currentRank", "Con questa ascensione " + name + " non può essere al livello "
                        + skill.currentLevel() + ": cambia prima l'abilità.");
            }
            if (skill.targetLevel() > highestLevel(skill.type(), skill.position(), progress.targetRank())) {
                problems.putIfAbsent("targetRank", "Con questo obiettivo " + name + " non può arrivare al livello "
                        + skill.targetLevel() + ": cambia prima l'abilità.");
            }
        }
        return problems;
    }

    /** Every wrong field of the echoes with its message. */
    public Map<String, String> echoProblems(List<EchoGoal> echoes) {
        Map<String, String> problems = new LinkedHashMap<>();
        Map<Integer, Integer> found = new HashMap<>();
        for (int index = 0; index < echoes.size(); index++) {
            EchoGoal echo = echoes.get(index);
            String prefix = "echoes[" + index + "].";
            if (echo.slot() < 1 || echo.slot() > OwnedEcho.SLOTS) {
                problems.put(prefix + "slot", "Il posto va da 1 a " + OwnedEcho.SLOTS + ".");
            } else if (found.put(echo.slot(), index) != null) {
                problems.put(prefix + "slot", "C'è già un eco in questo posto.");
            }
            if (!gameRules.echoMaxLevels().containsKey(echo.rarity())) {
                problems.put(prefix + "rarity", "La rarità di un eco va da 2 a 5.");
                continue;
            }
            checkEchoLevels(problems, prefix, echo);
        }
        return problems;
    }

    /**
     * Every wrong field of what the user wrote about the echoes (D156), to call when the levels are right.
     *
     * @param catalog the echoes of the catalog by id
     */
    public Map<String, String> echoDetailProblems(List<EchoEntry> entries, Map<String, Echo> catalog) {
        Map<String, String> problems = new LinkedHashMap<>();
        int totalCost = 0;
        for (int index = 0; index < entries.size(); index++) {
            EchoDetails details = entries.get(index).details();
            String prefix = "echoes[" + index + "].";
            if (details.isWithoutEcho()) {
                problems.put(prefix + "echoId", "Scegli prima quale eco è.");
            }
            if (details.echoId() == null) {
                continue;
            }
            Echo echo = catalog.get(details.echoId());
            if (echo == null) {
                problems.put(prefix + "echoId", "Questo eco non è nel catalogo.");
                continue;
            }
            totalCost += echo.getCost();
            if (details.sonataId() != null
                    && echo.getSonatas().stream().noneMatch(sonata -> sonata.getId().equals(details.sonataId()))) {
                problems.put(prefix + "sonataId", "Questo eco non può avere questo set.");
            }
            EchoGoal goal = entries.get(index).goal();
            problems.putAll(echoStatCalculator.problems(prefix, echo, details.at(goal.rarity(), goal.currentLevel())));
        }
        echoStatCalculator.costProblem(totalCost).ifPresent(problem -> problems.put("echoes", problem));
        return problems;
    }

    private void checkEchoLevels(Map<String, String> problems, String prefix, EchoGoal echo) {
        int highest = gameRules.maxLevel(ExpTrack.ECHO, echo.rarity());
        String range = "Con questa rarità il livello va da 0 a " + highest + ".";
        boolean currentOk = echo.currentLevel() >= 0 && echo.currentLevel() <= highest;
        boolean targetOk = echo.targetLevel() >= 0 && echo.targetLevel() <= highest;
        if (!currentOk) {
            problems.put(prefix + "currentLevel", range);
        }
        if (!targetOk) {
            problems.put(prefix + "targetLevel", range);
        } else if (currentOk && echo.targetLevel() < echo.currentLevel()) {
            problems.put(prefix + "targetLevel", LOWER_GOAL);
        }
    }

    // The five main skills start from level 1; the others are locked, level 0, until the first upgrade
    private static int lowestLevel(SkillType type) {
        return UpgradeTrack.of(type) == UpgradeTrack.MAIN_SKILL ? 1 : 0;
    }

    // The upgrades are in order, each with its minimum rank: the level is as high as the ones the rank allows
    private int highestLevel(SkillType type, int position, int rank) {
        UpgradeTrack track = UpgradeTrack.of(type);
        if (track == UpgradeTrack.INHERENT_SKILL) {
            return gameRules.minRankOf(track, position) <= rank ? 1 : 0;
        }
        int level = lowestLevel(type);
        while (level < gameRules.skillMaxLevels().get(type) && gameRules.minRankOf(track, level + 1) <= rank) {
            level++;
        }
        return level;
    }

    // A stat bonus has no name in the catalog
    private static String nameOf(CharacterSkill node) {
        return node.getName() == null ? "il bonus alle statistiche " + node.getPosition() : node.getName();
    }

    /** The levels of a skill as the user writes them. */
    public record SkillLevels(String skillId, int currentLevel, int targetLevel) {}
}
