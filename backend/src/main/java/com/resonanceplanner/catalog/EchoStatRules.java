package com.resonanceplanner.catalog;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * The stats an echo can have, read from echo-stats.json at startup like GameRules (D33, D156): the main stats by cost
 * and rarity, with their value at level 0, and the values of the substats, the same for every rarity.
 *
 * @param growthPerLevel what every level adds to a main stat, as a part of its value at level 0
 * @param levelsPerSubstat a new substat every this many levels, up to the maximum of the rarity
 */
public record EchoStatRules(
        @NotNull @Positive BigDecimal growthPerLevel,
        @Positive int maxTotalCost,
        @Positive int levelsPerSubstat,
        @NotEmpty Map<Integer, @NotNull @PositiveOrZero Integer> maxSubstats,
        @NotEmpty List<@Valid @NotNull CostStats> costs,
        @NotEmpty List<@Valid @NotNull Substat> substats) {

    /** The echoes of a cost: the second stat is always the same, the main one is one of these. */
    public record CostStats(@Positive int cost, @Valid @NotNull MainStat secondStat,
            @NotEmpty List<@Valid @NotNull MainStat> mainStats) {}

    /** A main stat with its value at level 0, by rarity. */
    public record MainStat(@NotNull Stat stat, @NotEmpty Map<Integer, @NotNull @Positive BigDecimal> base) {}

    /** The values that a substat can have, from the lowest. */
    public record Substat(@NotNull Stat stat, @NotEmpty List<@NotNull @Positive BigDecimal> values) {

        BigDecimal highest() {
            return values.getLast();
        }

        boolean allows(BigDecimal value) {
            return values.stream().anyMatch(allowed -> allowed.compareTo(value) == 0);
        }
    }

    public CostStats ofCost(int cost) {
        return costs.stream()
                .filter(item -> item.cost() == cost)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("echo-stats.json has no echoes of cost " + cost));
    }

    public Optional<MainStat> mainStat(int cost, Stat stat) {
        return ofCost(cost).mainStats().stream().filter(item -> item.stat() == stat).findFirst();
    }

    public Optional<Substat> substat(Stat stat) {
        return substats.stream().filter(item -> item.stat() == stat).findFirst();
    }

    /** How many substats an echo can have at a level. */
    public int substatsAt(int rarity, int level) {
        return Math.min(maxSubstats.get(rarity), level / levelsPerSubstat);
    }

    /** The value of a main stat at a level, with all its decimals. */
    public StatBonus valueAt(MainStat stat, int rarity, int level) {
        BigDecimal growth = BigDecimal.ONE.add(growthPerLevel.multiply(BigDecimal.valueOf(level)));
        return new StatBonus(stat.stat(), stat.base().get(rarity).multiply(growth));
    }

    /** Only for the validation, never read from the file. */
    @JsonIgnore
    @AssertTrue(message = "deve avere ogni statistica principale per ogni rarità di maxSubstats")
    public boolean isEveryRarityPresent() {
        if (maxSubstats == null || costs == null) {
            return true; // @NotEmpty reports what is missing
        }
        return costs.stream().allMatch(cost -> cost.secondStat().base().keySet().equals(maxSubstats.keySet())
                && cost.mainStats().stream().allMatch(stat -> stat.base().keySet().equals(maxSubstats.keySet())));
    }
}
