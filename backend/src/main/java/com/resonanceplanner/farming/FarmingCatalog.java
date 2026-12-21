package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.FarmingSourceType;
import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.catalog.UpgradeTrack;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * The part of the catalog that the farming calculation needs (D112), as plain values: the calculation works on it
 * without the database.
 *
 * @param expToNext EXP to go from each level to the next one, by table
 * @param costs the cost of each step as quantity by material id, by character or weapon and track; only for the
 *     characters and the weapons of the user (D145)
 * @param materials every material, by id
 * @param sources every farming source, with its average drops in the SOL3 phase of the user (D145)
 * @param shellCreditPerExp the Shell Credit for each EXP
 * @param waveplatesPerDay the Waveplate that regenerate in a day (240)
 * @param weeklyBossClaims how many times a week the weekly bosses give their drops, all together (3, D145)
 */
public record FarmingCatalog(
        Map<ExpTable, Map<Integer, Integer>> expToNext,
        Map<CostTable, Map<Integer, Map<String, Integer>>> costs,
        Map<String, MaterialInfo> materials,
        List<Source> sources,
        Map<ExpTrack, BigDecimal> shellCreditPerExp,
        int waveplatesPerDay,
        int weeklyBossClaims) {

    // Read-only copies, the maps inside the maps too; no Waveplate or claims would make the estimates divide by zero
    public FarmingCatalog {
        expToNext = expToNext.entrySet().stream()
                .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, entry -> Map.copyOf(entry.getValue())));
        costs = costs.entrySet().stream()
                .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, entry -> Map.copyOf(entry.getValue())));
        shellCreditPerExp = Map.copyOf(shellCreditPerExp);
        materials = Map.copyOf(materials);
        sources = List.copyOf(sources);
        if (waveplatesPerDay <= 0 || weeklyBossClaims <= 0) {
            throw new IllegalArgumentException("Waveplate in a day and weekly claims must be positive: "
                    + waveplatesPerDay + ", " + weeklyBossClaims);
        }
    }

    /** The only material of the CREDIT category: Shell Credit pays for every level (D93). */
    public String creditMaterialId() {
        List<String> credits = materials.values().stream()
                .filter(material -> material.category() == MaterialCategory.CREDIT)
                .map(MaterialInfo::id)
                .toList();
        if (credits.size() != 1) {
            throw new IllegalStateException("The catalog must have exactly one CREDIT material, found " + credits);
        }
        return credits.getFirst();
    }

    /**
     * A material; {@code exp} is set only for the materials that give EXP, {@code series} and {@code tier} only for the
     * ones synthesized 3 to 1 (D145).
     */
    public record MaterialInfo(String id, String name, MaterialCategory category, Integer exp, String series,
            Integer tier) {}

    /** An EXP table: the characters have one, with no rarity; weapons and echoes have one for each rarity. */
    public record ExpTable(ExpTrack track, Integer rarity) {}

    /** The costs of one track of a character or of a weapon. */
    public record CostTable(String ownerId, UpgradeTrack track) {}

    /** Where materials come from: what a run costs and what it gives on average; the type is what events boost (D94). */
    public record Source(String id, String name, FarmingSourceType type, int waveplateCost, int minutesPerRun,
            List<Drop> drops) {

        public Source {
            drops = List.copyOf(drops);
        }

        /** True for the weekly bosses, which share a number of claims a week (D145). */
        public boolean isWeekly() {
            return type == FarmingSourceType.WEEKLY_CHALLENGE;
        }
    }

    /** The average quantity of a material in one run, with at most two decimals (D98). */
    public record Drop(String materialId, BigDecimal avgQuantity, boolean estimated) {}
}
