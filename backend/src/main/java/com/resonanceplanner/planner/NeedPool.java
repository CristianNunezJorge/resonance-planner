package com.resonanceplanner.planner;

import com.resonanceplanner.farming.FarmingYields;
import com.resonanceplanner.farming.NeedCalculator;
import com.resonanceplanner.roster.RosterGoal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * What every goal still misses while the planner works (D123, point 1), in the points of
 * {@link FarmingYields}. The inventory is given to the goals in order of priority, and so is everything a run
 * gives. It is the working state of one calculation: it changes run after run and is never shared.
 */
class NeedPool {

    private final FarmingYields yields;
    // In order of priority; inside a goal by material, in the order of D112
    private final List<GoalNeed> missing = new ArrayList<>();
    private final Map<String, Long> initialMissing = new HashMap<>();

    NeedPool(List<RosterGoal> goals, Map<String, Long> inventory, FarmingYields yields) {
        this.yields = yields;
        NeedCalculator needs = new NeedCalculator(yields.catalog());
        Map<String, Long> left = yields.ownedPoints(inventory);
        for (RosterGoal goal : RosterGoal.withSharedLevelsOnce(goals)) {
            missing.add(new GoalNeed(goal.characterId(), missingOf(needs.needOf(goal).quantities(), left)));
        }
        missing.forEach(goal -> goal.materials().forEach((materialId, points) -> {
            if (points > 0) {
                initialMissing.merge(materialId, points, Math::addExact);
            }
        }));
    }

    /** The material ids that were missing at the start, in the order of the calculation (D112). */
    List<String> initialMaterials() {
        return initialMissing.keySet().stream().sorted(yields.order()).toList();
    }

    /** The units of a material that were missing at the start, for every goal together, rounded up. */
    long initialMissing(String materialId) {
        return yields.toUnits(materialId, initialMissing.getOrDefault(materialId, 0L));
    }

    /** The units of a material that are still missing, rounded up. */
    long stillMissing(String materialId) {
        long points = 0;
        for (GoalNeed goal : missing) {
            points = Math.addExact(points, goal.materials().getOrDefault(materialId, 0L));
        }
        return yields.toUnits(materialId, points);
    }

    /** Every material that is still missing, in order of priority: first goal first. */
    List<Target> targets() {
        List<Target> targets = new ArrayList<>();
        missing.forEach(goal -> goal.materials().forEach((materialId, points) -> {
            if (points > 0) {
                targets.add(new Target(goal.characterId(), materialId, points));
            }
        }));
        return targets;
    }

    /** Gives what the runs produced, in points, to the goals in order of priority. */
    void add(Map<String, Long> gainedPoints) {
        Map<String, Long> left = new HashMap<>(gainedPoints);
        missing.forEach(goal -> yields.cover(goal.materials(), left));
    }

    // The part of each material that the inventory still left does not cover; the inventory shrinks as it is given
    private Map<String, Long> missingOf(Map<String, Long> required, Map<String, Long> left) {
        Map<String, Long> materials = new LinkedHashMap<>();
        required.entrySet().stream()
                .filter(entry -> entry.getValue() > 0)
                .sorted(Map.Entry.comparingByKey(yields.order()))
                .forEach(entry -> materials.put(entry.getKey(), yields.toPoints(entry.getKey(), entry.getValue())));
        yields.cover(materials, left);
        return materials;
    }

    // The materials of a goal still missing, in points; no character for a weapon that nobody uses
    private record GoalNeed(String characterId, Map<String, Long> materials) {}

    /** A material that a goal still misses, in points; the character is null for a weapon that nobody uses. */
    record Target(String characterId, String materialId, long missingPoints) {}
}
