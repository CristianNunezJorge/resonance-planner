package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.SkillType;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Everything the user wants to grow together (D145): a character of the roster with its skills, its echoes and the
 * weapon it uses, or a weapon that no character uses. The farming calculation and the planner work on these goals.
 *
 * @param characterId null for a weapon without a character
 * @param levelGroup the same for the characters that share level and ascensions, like the Rovers (D147); null for the
 *     others
 * @param progress level and rank of the character, null for a weapon without a character and for a character whose
 *     levels are counted with another one of its group
 */
public record RosterGoal(String characterId, String levelGroup, Progress progress, List<SkillGoal> skills,
        List<EchoGoal> echoes, List<WeaponGoal> weapons) {

    public RosterGoal {
        skills = List.copyOf(skills);
        echoes = List.copyOf(echoes);
        weapons = List.copyOf(weapons);
    }

    static RosterGoal ofFreeWeapon(WeaponGoal weapon) {
        return new RosterGoal(null, null, null, List.of(), List.of(), List.of(weapon));
    }

    /**
     * The goals to sum: levels and ascensions shared by a group are paid once, by its first goal in the given order
     * (D147). The others keep their skills, echoes and weapons.
     */
    public static List<RosterGoal> withSharedLevelsOnce(List<RosterGoal> goals) {
        Set<String> counted = new HashSet<>();
        return goals.stream()
                .map(goal -> goal.levelGroup() == null || counted.add(goal.levelGroup())
                        ? goal
                        : goal.withoutProgress())
                .toList();
    }

    private RosterGoal withoutProgress() {
        return new RosterGoal(characterId, levelGroup, null, skills, echoes, weapons);
    }

    /** A node of the skill tree: the position says which one, for the types that have more than one. */
    public record SkillGoal(String skillId, SkillType type, int position, int currentLevel, int targetLevel) {}

    public record EchoGoal(int slot, int rarity, int currentLevel, int targetLevel) {}

    public record WeaponGoal(String weaponId, int rarity, Progress progress) {}
}
