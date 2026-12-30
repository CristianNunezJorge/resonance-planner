package com.resonanceplanner.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * The bonuses that are always on, read from fixed-bonuses.json at startup like GameRules (D33, D156). The effects of
 * the game are texts: here are only the parts of them that have no condition, by the id of who gives them.
 *
 * @param statNodeValues what a stat bonus of the skill tree gives at level 1 and at level 2
 * @param sonatas by set, and then by the pieces that are needed
 */
public record FixedBonuses(
        @NotEmpty Map<Stat, @NotNull @Size(min = STAT_NODE_LEVELS, max = STAT_NODE_LEVELS)
                List<@NotNull @Positive BigDecimal>> statNodeValues,
        @NotEmpty Map<String, @NotNull @Valid CharacterBonuses> characters,
        @NotEmpty Map<String, @NotEmpty List<@NotNull @Valid WeaponBonus>> weapons,
        @NotEmpty Map<String, @NotEmpty Map<Integer, @NotEmpty List<@NotNull @Valid StatBonus>>> sonatas,
        @NotEmpty Map<String, @NotEmpty List<@NotNull @Valid MainEchoBonus>> mainEchoes) {

    private static final int STAT_NODE_LEVELS = 2;
    private static final int STAT_NODES = 4;

    /**
     * The bonuses of a character.
     *
     * @param statNodes the stat of each of the four bonuses of the skill tree
     * @param inherentSkills by position, only the ones with a bonus that is always on
     * @param chain the same for the nodes of the resonance chain
     */
    public record CharacterBonuses(
            @NotNull @Size(min = STAT_NODES, max = STAT_NODES) List<@NotNull Stat> statNodes,
            Map<Integer, @NotEmpty List<@NotNull @Valid StatBonus>> inherentSkills,
            Map<Integer, @NotEmpty List<@NotNull @Valid StatBonus>> chain) {

        public CharacterBonuses {
            inherentSkills = inherentSkills == null ? Map.of() : Map.copyOf(inherentSkills);
            chain = chain == null ? Map.of() : Map.copyOf(chain);
        }
    }

    /** The bonus of a weapon, with its value at each of the five refinements. */
    public record WeaponBonus(@NotNull Stat stat,
            @NotNull @Size(min = 5, max = 5) List<@NotNull @Positive BigDecimal> values) {}

    /** The bonus of an echo in the main slot; characterIds null = whoever wears it. */
    public record MainEchoBonus(@NotNull Stat stat, @NotNull @Positive BigDecimal value,
            List<@NotNull String> characterIds) {

        boolean isFor(String characterId) {
            return characterIds == null || characterIds.contains(characterId);
        }
    }

    /**
     * The ids that do not fit the catalog, empty when everything is right: a name with a mistake would only make its
     * bonus disappear. A character without its bonuses is wrong too.
     */
    public Set<String> idsOutOf(Collection<String> characterIds, Collection<String> weaponIds,
            Collection<String> sonataIds, Collection<String> echoIds) {
        Set<String> wrong = new HashSet<>(characterIds);
        wrong.removeAll(characters.keySet());
        addUnknown(wrong, characters.keySet(), characterIds);
        addUnknown(wrong, weapons.keySet(), weaponIds);
        addUnknown(wrong, sonatas.keySet(), sonataIds);
        addUnknown(wrong, mainEchoes.keySet(), echoIds);
        mainEchoes.values().stream().flatMap(List::stream)
                .filter(bonus -> bonus.characterIds() != null)
                .forEach(bonus -> addUnknown(wrong, bonus.characterIds(), characterIds));
        return wrong;
    }

    private static void addUnknown(Set<String> wrong, Collection<String> ids, Collection<String> known) {
        ids.stream().filter(id -> !known.contains(id)).forEach(wrong::add);
    }
}
