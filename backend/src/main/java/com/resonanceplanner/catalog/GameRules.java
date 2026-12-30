package com.resonanceplanner.catalog;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Game rules read from game-rules.json at startup (D33): a few constants that never change
 * while the app runs, so they stay in memory instead of the database.
 */
public record GameRules(
        @Valid @NotNull Regeneration waveplate,
        @Valid @NotNull Regeneration waveplateCrystals,
        @NotEmpty List<Integer> ascensionLevels,
        @Positive int maxLevel,
        @NotEmpty List<@Valid @NotNull StatGrowthPoint> characterStatGrowth,
        @Valid @NotNull CharacterPercents characterPercents,
        @Valid @NotNull SecondaryStatGrowth weaponSecondaryStatGrowth,
        @NotEmpty Map<Integer, @NotNull @Positive Integer> weaponMaxLevels,
        @NotEmpty Map<Integer, @NotNull @Positive Integer> echoMaxLevels,
        @NotEmpty Map<ExpTrack, @NotNull @Positive BigDecimal> shellCreditPerExp,
        @Positive int shellCreditPerTuning,
        @Positive int weeklyBossClaims,
        @NotEmpty List<Integer> minUnionLevelBySol3Phase,
        @Positive int defaultSol3Phase,
        @NotNull LocalDate demoEventsAnchorDate,
        @NotEmpty List<Integer> playTimeOptionsMinutes,
        @Positive int maxUnionLevel,
        @NotEmpty List<Integer> minUnionLevelByRank,
        @NotEmpty Map<SkillType, @NotNull @Positive Integer> skillMaxLevels,
        @NotEmpty Map<UpgradeTrack, @NotEmpty List<Integer>> skillMinRanks,
        @Positive int statBonusesPerCharacter) {

    // Every character has two inherent skills, each unlocked once
    private static final int INHERENT_SKILLS = 2;

    // Read-only copies; a missing list stays null so that the validation can report it
    public GameRules {
        ascensionLevels = ascensionLevels == null ? null : List.copyOf(ascensionLevels);
        characterStatGrowth = characterStatGrowth == null ? null : List.copyOf(characterStatGrowth);
        playTimeOptionsMinutes = playTimeOptionsMinutes == null ? null : List.copyOf(playTimeOptionsMinutes);
        minUnionLevelByRank = minUnionLevelByRank == null ? null : List.copyOf(minUnionLevelByRank);
        skillMaxLevels = skillMaxLevels == null ? null : Map.copyOf(skillMaxLevels);
        weaponMaxLevels = weaponMaxLevels == null ? null : Map.copyOf(weaponMaxLevels);
        echoMaxLevels = echoMaxLevels == null ? null : Map.copyOf(echoMaxLevels);
        shellCreditPerExp = shellCreditPerExp == null ? null : Map.copyOf(shellCreditPerExp);
        minUnionLevelBySol3Phase = minUnionLevelBySol3Phase == null ? null : List.copyOf(minUnionLevelBySol3Phase);
        skillMinRanks = skillMinRanks == null ? null : Map.copyOf(skillMinRanks);
    }

    /** The highest level of a skill of this type (D145), or null when the type has no levels, like the outro skill. */
    public Integer maxSkillLevel(SkillType type) {
        return skillMaxLevels.get(type);
    }

    /** False for the types without levels, like the outro skill. */
    public boolean hasLevels(SkillType type) {
        return maxSkillLevel(type) != null;
    }

    /** The five main skills start from level 1; the others are locked, level 0, until the first upgrade. */
    public int lowestSkillLevel(SkillType type) {
        return UpgradeTrack.of(type) == UpgradeTrack.MAIN_SKILL ? 1 : 0;
    }

    /**
     * How far a skill can go at an ascension rank. The upgrades are in order, each with its minimum rank: the level is
     * as high as the ones the rank allows. The two inherent skills have one upgrade each.
     */
    public int highestSkillLevel(SkillType type, int position, int rank) {
        UpgradeTrack track = UpgradeTrack.of(type);
        if (track == UpgradeTrack.INHERENT_SKILL) {
            return minRankOf(track, position) <= rank ? 1 : 0;
        }
        int level = lowestSkillLevel(type);
        while (level < maxSkillLevel(type) && minRankOf(track, level + 1) <= rank) {
            level++;
        }
        return level;
    }

    /**
     * The SOL3 phase of a Union Level, which decides the drops (D145); a user who never wrote it (null) gets the default
     * phase. Some phases also ask for a quest in the game: the app cannot know it, so it trusts the level.
     */
    public int sol3PhaseOf(Integer unionLevel) {
        if (unionLevel == null) {
            return defaultSol3Phase;
        }
        return (int) minUnionLevelBySol3Phase.stream().filter(level -> level <= unionLevel).count();
    }

    /** The stats of a character at the maximum level (D154). */
    public BaseStats statsAtMaxLevel(BaseStats levelOne) {
        return statsAt(levelOne, maxLevel, ascensionLevels.size());
    }

    /** The stats of a character at a level that its ascension rank allows (D154). */
    public BaseStats statsAt(BaseStats levelOne, int level, int rank) {
        List<StatGrowthPoint> ends = characterStatGrowth.stream().filter(point -> point.rank() == rank).toList();
        return ends.getFirst().statsAt(levelOne, level, ends.getLast());
    }

    /** True when a character of this ascension rank can be at this level: rank 1 goes from 20 to 40 (D34). */
    public boolean isLevelOfRank(int level, int rank) {
        List<StatGrowthPoint> ends = characterStatGrowth.stream().filter(point -> point.rank() == rank).toList();
        return !ends.isEmpty() && level >= ends.getFirst().level() && level <= ends.getLast().level();
    }

    /** The stats of a weapon at a level that its ascension rank allows (D156). */
    public WeaponStats weaponStatsAt(WeaponStats levelOne, int level, int rank) {
        List<StatGrowthPoint> ends = characterStatGrowth.stream().filter(point -> point.rank() == rank).toList();
        BigDecimal secondary = levelOne.secondary().multiply(weaponSecondaryStatGrowth.at(level));
        return new WeaponStats(ends.getFirst().weaponAtkAt(levelOne.atk(), level, ends.getLast()), secondary);
    }

    /** The stats of a weapon at the maximum level of its rarity, after its last ascension (D156). */
    public WeaponStats weaponStatsAtMaxLevel(WeaponStats levelOne, int rarity) {
        return weaponStatsAt(levelOne, maxLevel(ExpTrack.WEAPON, rarity), stepsOf(UpgradeTrack.WEAPON_ASCENSION, rarity));
    }

    /** True when a weapon of this rarity can be at this level with this rank: the ones with 1 and 2 stars stop at 70. */
    public boolean isLevelOfWeaponRank(int level, int rank, int rarity) {
        return rank <= stepsOf(UpgradeTrack.WEAPON_ASCENSION, rarity) && isLevelOfRank(level, rank);
    }

    /** The highest level of a character, or of a weapon or an echo of this rarity (D145). */
    public int maxLevel(ExpTrack track, Integer rarity) {
        if (track == ExpTrack.CHARACTER) {
            return maxLevel;
        }
        Integer max = (track == ExpTrack.WEAPON ? weaponMaxLevels : echoMaxLevels).get(rarity);
        if (max == null) {
            throw new IllegalStateException("game-rules.json has no maximum level for " + track + " of rarity " + rarity);
        }
        return max;
    }

    /** How many steps a cost has (D145): a weapon has an ascension for every cap below its maximum level. */
    public int stepsOf(UpgradeTrack track, Integer rarity) {
        return switch (track) {
            case CHARACTER_ASCENSION -> ascensionLevels.size();
            case WEAPON_ASCENSION -> {
                int max = maxLevel(ExpTrack.WEAPON, rarity);
                yield (int) ascensionLevels.stream().filter(level -> level < max).count();
            }
            case MAIN_SKILL, INHERENT_SKILL, STAT_BONUS -> skillMinRanks.get(track).size();
        };
    }

    /** The ascension rank a character needs for a step of a skill (D145), or null for the ascensions. */
    public Integer minRankOf(UpgradeTrack track, int step) {
        return track.isSkill() ? skillMinRanks.get(track).get(step - track.firstStep()) : null;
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

    /**
     * The growth of the stats has the lowest and the highest level of every rank, in order. Only for the validation,
     * never read from the file.
     */
    @JsonIgnore
    @AssertTrue(message = "deve avere in characterStatGrowth il primo e l'ultimo livello di ogni grado, in ordine")
    public boolean isStatGrowthComplete() {
        if (characterStatGrowth == null || ascensionLevels == null) {
            return true; // @NotEmpty reports the missing list
        }
        List<List<Integer>> expected = new ArrayList<>();
        for (int rank = 0; rank <= ascensionLevels.size(); rank++) {
            expected.add(List.of(rank, rank == 0 ? 1 : ascensionLevels.get(rank - 1)));
            expected.add(List.of(rank, rank == ascensionLevels.size() ? maxLevel : ascensionLevels.get(rank)));
        }
        return characterStatGrowth.stream().map(point -> List.of(point.rank(), point.level())).toList()
                .equals(expected);
    }

    /**
     * The first phase starts from Union Level 1, the others never before the previous one, and the default one exists.
     * Only for the validation, never read from the file.
     */
    @JsonIgnore
    @AssertTrue(message = "deve avere le fasi SOL3 in ordine, dalla prima che parte da 1, e una fase predefinita tra queste")
    public boolean isSol3PhasesConsistent() {
        return minUnionLevelBySol3Phase == null || minUnionLevelBySol3Phase.isEmpty()
                || (minUnionLevelBySol3Phase.getFirst() == 1
                && minUnionLevelBySol3Phase.stream().sorted().toList().equals(minUnionLevelBySol3Phase)
                && defaultSol3Phase <= minUnionLevelBySol3Phase.size());
    }

    /**
     * The credits for the EXP of every track, and the minimum rank of every skill step: as many as the levels to gain,
     * and never above the last rank. Only for the validation, never read from the file.
     */
    @JsonIgnore
    @AssertTrue(message = "deve avere shellCreditPerExp per ogni percorso e skillMinRanks per ogni livello delle abilità")
    public boolean isProgressionComplete() {
        if (shellCreditPerExp == null || skillMinRanks == null || skillMaxLevels == null || ascensionLevels == null) {
            return true; // @NotEmpty reports the missing one
        }
        return shellCreditPerExp.keySet().equals(Set.of(ExpTrack.values()))
                && hasMinRanks(UpgradeTrack.MAIN_SKILL, skillMaxLevels.getOrDefault(SkillType.NORMAL_ATTACK, 0) - 1)
                && hasMinRanks(UpgradeTrack.INHERENT_SKILL, INHERENT_SKILLS)
                && hasMinRanks(UpgradeTrack.STAT_BONUS, skillMaxLevels.getOrDefault(SkillType.STAT_BONUS, 0));
    }

    private boolean hasMinRanks(UpgradeTrack track, int steps) {
        List<Integer> ranks = skillMinRanks.get(track);
        return ranks != null && ranks.size() == steps
                && ranks.stream().allMatch(rank -> rank >= 0 && rank <= ascensionLevels.size());
    }

    /** Maximum and regeneration time of Waveplate or Waveplate Crystals (D28). */
    public record Regeneration(@Positive int max, @Positive int regenMinutes) {}
}
