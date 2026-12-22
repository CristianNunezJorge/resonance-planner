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

    /**
     * Which materials a character or a weapon uses; a weapon has only the two series. The last two are exceptions of
     * the Rovers (D147), null for everyone else.
     *
     * @param skillEnemySeries the enemy series of the skills, when it is not the one of the ascensions
     * @param bossQuantity how many boss materials every ascension that uses them takes, instead of the common template
     */
    public record UpgradeMaterialsData(String boss, String localSpecialty, String weeklyBoss, String enemySeries,
            String forgerySeries, String skillEnemySeries, Integer bossQuantity) {

        public UpgradeMaterialsData {
            if (bossQuantity != null && bossQuantity < 1) {
                throw new IllegalStateException("bossQuantity must be at least 1, found " + bossQuantity);
            }
        }

        /** The enemy series of a track: only the skills can have their own. */
        String enemySeriesOf(UpgradeTrack track) {
            return track.isSkill() && skillEnemySeries != null ? skillEnemySeries : enemySeries;
        }

        /** The quantity of a cost line for this character or weapon. */
        int quantityOf(LineData line) {
            return line.slot() == Slot.BOSS && bossQuantity != null ? bossQuantity : line.quantity();
        }
    }
}
