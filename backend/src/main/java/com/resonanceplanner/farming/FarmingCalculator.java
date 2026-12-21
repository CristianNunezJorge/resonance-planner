package com.resonanceplanner.farming;

import com.resonanceplanner.farming.FarmingCatalog.Drop;
import com.resonanceplanner.farming.FarmingCatalog.Source;
import com.resonanceplanner.farming.FarmingPlan.MaterialLine;
import com.resonanceplanner.farming.FarmingPlan.SourceLine;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * From a need and the inventory to the runs, Waveplate, minutes and days that are missing (D112). Each material
 * comes from the source that gives the most of it in a run; the materials are calculated in a fixed order and every
 * run subtracts all that it gives, by-products too. A tier of a series also covers the higher ones, 3 to 1 (D145).
 * The quantities are counted in points ({@link FarmingYields}): the calculation is exact, with no floating point.
 */
public class FarmingCalculator {

    private static final int DAYS_PER_WEEK = 7;

    private final FarmingCatalog catalog;
    private final FarmingYields yields;

    public FarmingCalculator(FarmingCatalog catalog) {
        this.catalog = catalog;
        this.yields = new FarmingYields(catalog);
    }

    public FarmingPlan plan(Need need, Map<String, Long> inventory, Integer playTimeMinutes) {
        Map<String, Long> required = requiredInOrder(need);
        Map<String, Long> missing = missingPoints(required, inventory);
        List<MaterialLine> materials = materialLines(required, missing, inventory);
        List<SourceLine> sources = sourceLines(runsBySource(missing));
        long waveplates = 0;
        long minutes = 0;
        long weeklyRuns = 0;
        for (SourceLine line : sources) {
            waveplates = Math.addExact(waveplates, line.waveplates());
            minutes = Math.addExact(minutes, line.minutes());
            weeklyRuns += yields.source(line.farmingSourceId()).isWeekly() ? line.runs() : 0;
        }
        boolean containsEstimates = sources.stream()
                .flatMap(line -> yields.source(line.farmingSourceId()).drops().stream())
                .anyMatch(Drop::estimated);
        return new FarmingPlan(materials, sources, waveplates, minutes,
                estimatedDays(waveplates, minutes, weeklyRuns, playTimeMinutes), containsEstimates);
    }

    // Every line with a quantity, in the order of the calculation
    private Map<String, Long> requiredInOrder(Need need) {
        Map<String, Long> units = need.quantities();
        Map<String, Long> required = new LinkedHashMap<>();
        units.keySet().stream()
                .filter(materialId -> units.get(materialId) > 0)
                .sorted(yields.order())
                .forEach(materialId -> required.put(materialId, units.get(materialId)));
        return required;
    }

    // What the inventory does not cover, in points and in the same order
    private Map<String, Long> missingPoints(Map<String, Long> required, Map<String, Long> inventory) {
        Map<String, Long> missing = new LinkedHashMap<>();
        required.forEach((materialId, units) -> missing.put(materialId, yields.toPoints(materialId, units)));
        yields.cover(missing, yields.ownedPoints(inventory));
        return missing;
    }

    private List<MaterialLine> materialLines(Map<String, Long> required, Map<String, Long> missing,
            Map<String, Long> inventory) {
        List<MaterialLine> lines = new ArrayList<>();
        required.forEach((materialId, units) -> lines.add(new MaterialLine(materialId, yields.nameOf(materialId),
                yields.categoryOf(materialId), units,
                yields.owned(materialId, inventory),
                yields.toUnits(materialId, missing.get(materialId)))));
        return lines;
    }

    // Runs by source id, in the order the sources were chosen
    private Map<String, Long> runsBySource(Map<String, Long> missing) {
        Map<String, Long> left = new LinkedHashMap<>(missing);
        Map<String, Long> runs = new LinkedHashMap<>();
        for (String materialId : missing.keySet()) {
            long points = left.get(materialId);
            if (points == 0) {
                continue;
            }
            Source source = yields.bestSourceOf(materialId);
            Map<String, Long> perRun = yields.pointsPerRun(source.id());
            long sourceRuns = Math.ceilDiv(points, yields.usablePoints(perRun, materialId));
            runs.merge(source.id(), sourceRuns, Math::addExact);
            // Everything the runs give lowers what is still missing, by-products included
            Map<String, Long> gained = new HashMap<>();
            perRun.forEach((id, pointsOfOne) -> gained.put(id, Math.multiplyExact(pointsOfOne, sourceRuns)));
            yields.cover(left, gained);
        }
        return runs;
    }

    private List<SourceLine> sourceLines(Map<String, Long> runs) {
        List<SourceLine> lines = new ArrayList<>();
        runs.forEach((sourceId, sourceRuns) -> {
            Source source = yields.source(sourceId);
            lines.add(new SourceLine(sourceId, source.name(), sourceRuns,
                    Math.multiplyExact(sourceRuns, source.waveplateCost()),
                    Math.multiplyExact(sourceRuns, source.minutesPerRun())));
        });
        return lines;
    }

    // The slowest: the Waveplate that regenerate in a day, the minutes the user plays (D112, point 6) and the claims
    // of the weekly bosses in a week (D145)
    private Long estimatedDays(long waveplates, long minutes, long weeklyRuns, Integer playTimeMinutes) {
        if (playTimeMinutes == null) {
            return null;
        }
        long days = Math.max(Math.ceilDiv(waveplates, catalog.waveplatesPerDay()),
                Math.ceilDiv(minutes, playTimeMinutes));
        return Math.max(days, weeklyDays(weeklyRuns));
    }

    // The claims of a week can all be used on one day; the next ones wait for the week after
    private long weeklyDays(long runs) {
        long weeks = Math.ceilDiv(runs, catalog.weeklyBossClaims());
        return weeks == 0 ? 0 : (weeks - 1) * DAYS_PER_WEEK + 1;
    }
}
