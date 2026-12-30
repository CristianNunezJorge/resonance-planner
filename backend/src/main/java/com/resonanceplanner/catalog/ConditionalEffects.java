package com.resonanceplanner.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * The effects that count only in a fight, read from conditional-effects.json at startup like FixedBonuses (D33, D156):
 * who plays says which ones are on. The text is the one of the game, because it is also the condition.
 *
 * @param sonatas by set, and then by the pieces that are needed
 */
public record ConditionalEffects(
        @NotEmpty Map<String, @NotNull @Valid CharacterEffects> characters,
        @NotEmpty Map<String, @NotEmpty List<@NotNull @Valid Effect>> weapons,
        @NotEmpty Map<String, @NotEmpty Map<Integer, @NotEmpty List<@NotNull @Valid Effect>>> sonatas,
        @NotEmpty Map<String, @NotEmpty List<@NotNull @Valid Effect>> mainEchoes) {

    /** The effects of a character: by main skill, and by position for the inherent skills and the nodes. */
    public record CharacterEffects(
            Map<SkillType, @NotEmpty List<@NotNull @Valid Effect>> skills,
            Map<Integer, @NotEmpty List<@NotNull @Valid Effect>> inherentSkills,
            Map<Integer, @NotEmpty List<@NotNull @Valid Effect>> chain) {

        public CharacterEffects {
            skills = skills == null ? Map.of() : Map.copyOf(skills);
            inherentSkills = inherentSkills == null ? Map.of() : Map.copyOf(inherentSkills);
            chain = chain == null ? Map.of() : Map.copyOf(chain);
        }
    }

    /**
     * An effect of the game.
     *
     * @param texts one for each refinement of a weapon or rarity of an echo, otherwise a single one
     * @param onlyTo the companions that get it, null for all of them
     * @param needs who else must be in the team, null when anyone will do
     * @param mode when the character has two that exclude each other, the one that gives it, with the name of the game
     * @param state the same for every effect that is a level of the same thing: only the strongest one counts
     * @param stacksWithNode when a node of the chain gives more stacks
     * @param always true when it has no condition, but {@link FixedBonuses} cannot hold it
     * @param replacedByChainNode the node that gives a stronger version of it
     * @param onlyFor the characters that have it, null for everyone
     */
    public record Effect(
            @NotEmpty List<@NotBlank String> texts, EffectTarget target, List<@NotBlank String> onlyTo,
            @Valid TeamNeed needs, String mode, String state, @Positive Integer maxStacks,
            @Valid NodeStacks stacksWithNode, Boolean always,
            @Min(1) @Max(6) Integer replacedByChainNode, List<@NotBlank String> onlyFor,
            @NotEmpty List<@NotNull @Valid Modifier> modifiers) {

        public Effect {
            target = Objects.requireNonNullElse(target, EffectTarget.SELF);
            maxStacks = Objects.requireNonNullElse(maxStacks, 1);
            always = Boolean.TRUE.equals(always);
        }

        @AssertTrue(message = "needs a value for each text")
        public boolean isWithAValueForEachText() {
            return modifiers.stream().allMatch(modifier -> modifier.kind() == ModifierKind.COUNTS_AS
                    || modifier.values().size() == texts.size());
        }

        @AssertTrue(message = "needs companions to be only for some of them")
        public boolean isForSomeCompanionsOnlyWhenItIsShared() {
            return onlyTo == null || target != EffectTarget.SELF;
        }

        /**
         * True when this companion gets it from the character that has it.
         *
         * @param isNext whether the companion enters the field right after that character
         */
        boolean isGivenTo(String companionId, boolean isNext) {
            return target != EffectTarget.SELF && (target != EffectTarget.NEXT || isNext)
                    && (onlyTo == null || onlyTo.contains(companionId));
        }

        boolean isFor(String characterId, int chainNodes) {
            return (onlyFor == null || onlyFor.contains(characterId))
                    && (replacedByChainNode == null || chainNodes < replacedByChainNode);
        }

        int maxStacksWith(int chainNodes) {
            return stacksWithNode != null && chainNodes >= stacksWithNode.chainNode()
                    ? stacksWithNode.maxStacks() : maxStacks;
        }
    }

    /**
     * How many of the others in the team, beside who gives the effect, must have this element. An effect with more
     * stacks has one for each of them.
     */
    public record TeamNeed(@NotNull Element element, @NotNull @Min(1) @Max(2) Integer others) {

        /** How many of these stacks it has with these others in the team, none when someone is missing. */
        int stacksWith(List<Element> team, int maxStacks) {
            int count = Math.toIntExact(team.stream().filter(element::equals).count());
            return count < others ? 0 : Math.min(maxStacks, count);
        }
    }

    public record NodeStacks(@NotNull @Min(1) @Max(6) Integer chainNode, @NotNull @Positive Integer maxStacks) {}

    /**
     * A number of an effect. Without an attack, an element, "coordinated" and moves it is worth for every move.
     *
     * @param stat only for a STAT
     * @param attack the type of the moves it is for; for a COUNTS_AS, the type they become
     * @param values in percent for one stack, or in points for HP, ATK and DEF; empty for a COUNTS_AS
     * @param scaling when the value grows with a stat of the character
     */
    public record Modifier(@NotNull ModifierKind kind, Stat stat, AttackType attack, Element element,
            Boolean coordinated, List<@NotNull @Valid MoveGroup> moves,
            List<@NotNull @Positive BigDecimal> values, @Valid Scaling scaling) {

        public Modifier {
            coordinated = Boolean.TRUE.equals(coordinated);
            moves = moves == null ? List.of() : List.copyOf(moves);
            values = values == null ? List.of() : List.copyOf(values);
        }

        @AssertTrue(message = "needs a stat only for a STAT, and an attack for a COUNTS_AS")
        public boolean isWithWhatItNeeds() {
            boolean isWithScope = attack != null || element != null || coordinated || !moves.isEmpty();
            return (kind == ModifierKind.STAT) == (stat != null) && (kind != ModifierKind.STAT || !isWithScope)
                    && (kind != ModifierKind.COUNTS_AS || attack != null && !moves.isEmpty());
        }

        Modifier withoutScaling() {
            return new Modifier(kind, stat, attack, element, coordinated, moves, values, null);
        }
    }

    /** Some moves of a skill of the character, or all of them without names. */
    public record MoveGroup(@NotNull SkillType skill, List<@NotBlank String> names) {

        boolean contains(SkillDamage.Move move) {
            return move.skill() == skill && (names == null || names.contains(move.name()));
        }
    }

    /**
     * How a value grows: once for every whole step of the stat above a limit.
     *
     * @param max the highest value for one stack
     */
    public record Scaling(@NotNull Stat stat, @NotNull @PositiveOrZero BigDecimal above,
            @NotNull @Positive BigDecimal step, @NotNull @Positive BigDecimal max) {}
}
