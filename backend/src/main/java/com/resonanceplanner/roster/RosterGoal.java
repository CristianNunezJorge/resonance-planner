package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.SkillType;
import java.util.List;

/**
 * Everything the user wants to grow together (D145): a character of the roster with its skills, its echoes and the
 * weapon it uses, or a weapon that no character uses. The farming calculation and the planner work on these goals.
 *
 * @param characterId null for a weapon without a character
 * @param progress level and rank of the character, null for a weapon without a character
 */
public record RosterGoal(String characterId, Progress progress, List<SkillGoal> skills, List<EchoGoal> echoes,
        List<WeaponGoal> weapons) {

    public RosterGoal {
        skills = List.copyOf(skills);
        echoes = List.copyOf(echoes);
        weapons = List.copyOf(weapons);
    }

    static RosterGoal ofFreeWeapon(WeaponGoal weapon) {
        return new RosterGoal(null, null, List.of(), List.of(), List.of(weapon));
    }

    /** A node of the skill tree: the position says which one, for the types that have more than one. */
    public record SkillGoal(String skillId, SkillType type, int position, int currentLevel, int targetLevel) {}

    public record EchoGoal(int slot, int rarity, int currentLevel, int targetLevel) {}

    public record WeaponGoal(String weaponId, int rarity, Progress progress) {}
}
