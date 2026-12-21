package com.resonanceplanner.planner;

import com.resonanceplanner.farming.FarmingYields;
import com.resonanceplanner.farming.Need;
import com.resonanceplanner.farming.NeedCalculator;
import com.resonanceplanner.planner.PlannerInput.CharacterGoal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * What every character still misses while the planner works (D123, point 1), in the points of
 * {@link FarmingYields}. The inventory is given to the characters in order of priority, and so is everything a run
 * gives. It is the working state of one calculation: it changes run after run and is never shared.
 */
class NeedPool {

    private final FarmingYields yields;
    // By character, in order of priority; inside a character by material, in the order of D112
    private final Map<String, Map<String, Long>> missing = new LinkedHashMap<>();
    private final Map<String, Long> initialMissing = new HashMap<>();

    NeedPool(List<CharacterGoal> characters, Map<String, Long> inventory, FarmingYields yields) {
        this.yields = yields;
        NeedCalculator needs = new NeedCalculator(yields.catalog());
        Map<String, Long> left = yields.ownedPoints(inventory);
        for (CharacterGoal character : characters) {
            Need need = needs.needOf(character.characterId(), character.progress());
            Map<String, Long> required = new HashMap<>(need.materials());
            if (need.exp() > 0) {
                required.put(FarmingYields.EXP_ID, need.exp());
            }
            missing.put(character.characterId(), missingOf(required, left));
        }
        missing.values().forEach(materials -> materials.forEach((materialId, points) -> {
            if (points > 0) {
                initialMissing.merge(materialId, points, Math::addExact);
            }
        }));
    }

    /** The material ids that were missing at the start, in the order of the calculation (D112). */
    List<String> initialMaterials() {
        return initialMissing.keySet().stream().sorted(yields.order()).toList();
    }

    /** The units of a material that were missing at the start, for every character together, rounded up. */
    long initialMissing(String materialId) {
        return yields.toUnits(materialId, initialMissing.getOrDefault(materialId, 0L));
    }

    /** The units of a material that are still missing, rounded up. */
    long stillMissing(String materialId) {
        long points = 0;
        for (Map<String, Long> materials : missing.values()) {
            points = Math.addExact(points, materials.getOrDefault(materialId, 0L));
        }
        return yields.toUnits(materialId, points);
    }

    /** Every material a character still misses, in order of priority: first character first. */
    List<Target> targets() {
        List<Target> targets = new ArrayList<>();
        missing.forEach((characterId, materials) -> materials.forEach((materialId, points) -> {
            if (points > 0) {
                targets.add(new Target(characterId, materialId, points));
            }
        }));
        return targets;
    }

    /** Gives what the runs produced, in points, to the characters in order of priority. */
    void add(Map<String, Long> gainedPoints) {
        Map<String, Long> left = new HashMap<>(gainedPoints);
        missing.values().forEach(materials -> yields.cover(materials, left));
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

    /** A material that a character still misses, in points. */
    record Target(String characterId, String materialId, long missingPoints) {}
}
