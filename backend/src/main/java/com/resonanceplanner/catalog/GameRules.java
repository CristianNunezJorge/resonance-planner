package com.resonanceplanner.catalog;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Game rules read from game-rules.json at startup (D33): a few constants that never change
 * while the app runs, so they stay in memory instead of the database.
 */
public record GameRules(
        @Valid @NotNull Regeneration waveplate,
        @Valid @NotNull Regeneration waveplateCrystals,
        @NotEmpty List<Integer> ascensionLevels,
        @Positive int maxLevel,
        @NotNull @Positive BigDecimal shellCreditPerExp,
        @Positive int sol3Phase,
        @NotNull LocalDate demoEventsAnchorDate,
        @NotEmpty List<Integer> playTimeOptionsMinutes,
        @Positive int maxUnionLevel,
        @NotEmpty List<Integer> minUnionLevelByRank,
        @NotEmpty Map<SkillType, @NotNull @Positive Integer> skillMaxLevels,
        @Positive int statBonusesPerCharacter) {

    // Read-only copies; a missing list stays null so that the validation can report it
    public GameRules {
        ascensionLevels = ascensionLevels == null ? null : List.copyOf(ascensionLevels);
        playTimeOptionsMinutes = playTimeOptionsMinutes == null ? null : List.copyOf(playTimeOptionsMinutes);
        minUnionLevelByRank = minUnionLevelByRank == null ? null : List.copyOf(minUnionLevelByRank);
        skillMaxLevels = skillMaxLevels == null ? null : Map.copyOf(skillMaxLevels);
    }

    /** The highest level of a skill of this type (D145), or null when the type has no levels, like the outro skill. */
    public Integer maxSkillLevel(SkillType type) {
        return skillMaxLevels.get(type);
    }

    /** The lowest Union Level that allows an ascension rank (D145): rank 0 is the first value. The rank must exist. */
    public int minUnionLevel(int rank) {
        return minUnionLevelByRank.get(rank);
    }

    /** The highest ascension rank a user with this Union Level can have (D145). */
    public int highestRank(int unionLevel) {
        int rank = 0;
        while (rank + 1 < minUnionLevelByRank.size() && minUnionLevelByRank.get(rank + 1) <= unionLevel) {
            rank++;
        }
        return rank;
    }

    /**
     * One Union Level for every rank, from rank 0 (level 1) to the last one, never decreasing and never above the
     * maximum: otherwise the application does not start. Only for the validation, never read from the file.
     */
    @JsonIgnore
    @AssertTrue(message = "deve avere un livello per ogni grado, dal grado 0, che parte da 1, non scende mai e non supera maxUnionLevel")
    public boolean isUnionLevelsByRankConsistent() {
        if (minUnionLevelByRank == null || ascensionLevels == null) {
            return true; // @NotEmpty reports the missing list
        }
        if (minUnionLevelByRank.size() != ascensionLevels.size() + 1 || minUnionLevelByRank.getFirst() != 1) {
            return false;
        }
        for (int rank = 1; rank < minUnionLevelByRank.size(); rank++) {
            if (minUnionLevelByRank.get(rank) < minUnionLevelByRank.get(rank - 1)) {
                return false;
            }
        }
        return minUnionLevelByRank.getLast() <= maxUnionLevel;
    }

    /** Maximum and regeneration time of Waveplate or Waveplate Crystals (D28). */
    public record Regeneration(@Positive int max, @Positive int regenMinutes) {}
}
