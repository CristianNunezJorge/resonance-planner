package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.requireId;

import com.resonanceplanner.catalog.FarmingSourceType;

/**
 * A farming source of farming-sources.json (D145). The quantities are in farming-rewards.json, because every source of
 * a kind gives the same; here there is only what changes: the unique material (a boss, a specialty) or the series
 * (a Forgery Challenge, common enemies).
 */
public record FarmingSourceData(String id, String name, FarmingSourceType type, Integer waveplateCost,
        Integer minutesPerRun, String rewards, String uniqueMaterial, String series) {

    public FarmingSourceData {
        requireId(id, "Farming source '" + id + "'");
        if (rewards == null) {
            throw new IllegalStateException("Farming source '" + id + "' needs the rewards of farming-rewards.json");
        }
    }
}
