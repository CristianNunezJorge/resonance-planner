package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;

import com.resonanceplanner.catalog.UpgradeTrack;
import java.util.List;

/**
 * A cost template of upgrade-costs.json (D145): the quantities are the same for every character, or for every weapon of
 * a rarity; only the materials change. A line names the slot, and {@link UpgradeMaterialsData} says which material
 * fills it.
 */
public record UpgradeCostData(UpgradeTrack track, Integer rarity, List<StepData> steps) {

    public UpgradeCostData {
        steps = readOnly(steps);
        if (track == null || (rarity == null) == (track == UpgradeTrack.WEAPON_ASCENSION)) {
            throw new IllegalStateException("A cost template needs a track, and a rarity only for the weapons: found"
                    + " track " + track + ", rarity " + rarity);
        }
        for (int index = 0; index < steps.size(); index++) {
            Integer step = steps.get(index).step();
            if (step == null || step != track.firstStep() + index) {
                throw new IllegalStateException("The steps of " + track + " must be in order from "
                        + track.firstStep() + ", found " + step);
            }
        }
    }

    public record StepData(Integer step, List<LineData> cost) {

        public StepData {
            cost = readOnly(cost);
            if (cost.isEmpty()) {
                throw new IllegalStateException("The step " + step + " of a cost template is empty");
            }
        }
    }

    public record LineData(Slot slot, Integer tier, Integer quantity) {

        public LineData {
            if (slot == null || quantity == null || quantity < 1 || (tier != null) != slot.hasTier()) {
                throw new IllegalStateException("A cost line needs a slot, a quantity from 1 and a tier only for ENEMY"
                        + " and FORGERY: found " + slot + ", tier " + tier + ", quantity " + quantity);
            }
        }
    }

    /** The role of a material in a cost. */
    public enum Slot {
        SHELL_CREDIT, BOSS, LOCAL_SPECIALTY, WEEKLY_BOSS, ENEMY, FORGERY;

        /** True for the materials synthesized 3 to 1: the line says the tier too. */
        boolean hasTier() {
            return this == ENEMY || this == FORGERY;
        }
    }

    /** Which materials a character or a weapon uses; a weapon has only the two series. */
    public record UpgradeMaterialsData(String boss, String localSpecialty, String weeklyBoss, String enemySeries,
            String forgerySeries) {}
}
