package com.resonanceplanner.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * What the moves of every character do at each level of their skill, read from skill-damage.json at startup like
 * GameRules (D33, D156).
 */
public record SkillDamage(@NotEmpty Map<String, @NotEmpty List<@NotNull @Valid Move>> characters) {

    private static final int SKILL_LEVELS = 10;

    /**
     * A move of a character, or of its main echo.
     *
     * @param skill null for the ones of an echo, which are in EchoDamage
     * @param stat HP, ATK or DEF: the one that the multiplier is a part of; null when it is not counted
     * @param attack the type of its damage, null for the moves that deal none
     * @param coordinated true for the coordinated attacks, which have a bonus of their own
     * @param element only when it is not the one of the character
     * @param multipliers one for each level of the skill, or a single one for the Outro Skills, which have no levels
     * @param increases what makes the multiplier bigger, only the ones with no condition
     */
    public record Move(@NotNull SkillType skill, @NotBlank String name, @NotNull MoveKind kind, Stat stat,
            AttackType attack, Boolean coordinated, Element element,
            @NotEmpty List<@NotNull MoveMultiplier> multipliers, List<@NotNull @Valid MoveIncrease> increases) {

        public Move {
            coordinated = Boolean.TRUE.equals(coordinated);
            increases = increases == null ? List.of() : List.copyOf(increases);
        }

        @AssertTrue(message = "needs a skill that has moves")
        public boolean isOfSkillWithMoves() {
            return skill != SkillType.INHERENT_SKILL && skill != SkillType.STAT_BONUS;
        }

        @AssertTrue(message = "needs a multiplier for each level")
        public boolean isWithAllLevels() {
            return multipliers.size() == (hasLevels() ? SKILL_LEVELS : 1);
        }

        @AssertTrue(message = "needs its stat, and its attack type if it deals damage")
        public boolean isWithWhatItNeeds() {
            return (kind == MoveKind.NOT_COUNTED || stat != null && stat.isPoints())
                    && (kind == MoveKind.DAMAGE) == (attack != null);
        }

        boolean hasLevels() {
            return skill != null && skill != SkillType.OUTRO_SKILL;
        }

        MoveMultiplier multiplierAt(int level) {
            return hasLevels() ? multipliers.get(level - 1) : multipliers.getFirst();
        }
    }

    /**
     * What makes a multiplier bigger, given by an inherent skill or by a node of the resonance chain.
     *
     * @param percent increases the multiplier by a part of itself
     * @param points adds to the multiplier as it is: some moves do this in the tables of the game
     */
    public record MoveIncrease(@Min(1) @Max(2) Integer inherentSkill, @Min(1) @Max(6) Integer chainNode,
            @Positive BigDecimal percent, @Positive BigDecimal points) {

        @AssertTrue(message = "needs one source and one value")
        public boolean isWithOneSourceAndOneValue() {
            return (inherentSkill == null) != (chainNode == null) && (percent == null) != (points == null);
        }
    }

    // A character removed from the files stays in the database: it has no moves here, but its page still opens
    public List<Move> movesOf(String characterId) {
        return characters.getOrDefault(characterId, List.of());
    }

    /** The characters without their moves and the ids that nobody has, empty when everything is right. */
    public Set<String> idsOutOf(Collection<String> characterIds) {
        Set<String> wrong = new HashSet<>(characterIds);
        wrong.removeAll(characters.keySet());
        characters.keySet().stream().filter(id -> !characterIds.contains(id)).forEach(wrong::add);
        return wrong;
    }
}
