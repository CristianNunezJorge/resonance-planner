package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;
import static com.resonanceplanner.seed.DataChecks.requireBetween;
import static com.resonanceplanner.seed.DataChecks.requireId;
import static com.resonanceplanner.seed.DataChecks.requireOptionalImagePath;
import static com.resonanceplanner.seed.DataChecks.requireOptionalText;
import static com.resonanceplanner.seed.DataChecks.requireText;

import com.resonanceplanner.catalog.WeaponStat;
import com.resonanceplanner.catalog.WeaponStats;
import com.resonanceplanner.catalog.WeaponType;
import com.resonanceplanner.seed.UpgradeCostData.UpgradeMaterialsData;
import java.util.List;

/** A weapon of weapons.json (D145): the name of its effect and the text for each refinement from 1 to 5, in order. */
public record WeaponData(String id, String name, WeaponType weaponType, Integer rarity, String secondaryStat,
        WeaponStats baseStats, String effectName, UpgradeMaterialsData materials,
        List<RefinementData> refinements, String icon) {

    private static final int MAX_REFINEMENT = 5;

    // The lengths of the columns of weapon (V7)
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_STAT_LENGTH = 40;
    private static final int MAX_EFFECT_NAME_LENGTH = 120;

    public WeaponData {
        refinements = readOnly(refinements);
        String owner = "Weapon '" + id + "'";
        requireId(id, owner);
        requireText(name, MAX_NAME_LENGTH, owner, "a name");
        if (weaponType == null) {
            throw new IllegalStateException(owner + " needs a weaponType");
        }
        requireBetween(rarity, 1, 5, owner, "a rarity");
        requireOptionalText(secondaryStat, MAX_STAT_LENGTH, owner, "a secondaryStat");
        if (secondaryStat == null || baseStats == null || baseStats.atk() == null || baseStats.atk() <= 0
                || baseStats.secondary() == null || baseStats.secondary().signum() <= 0) {
            throw new IllegalStateException(owner + " needs a secondaryStat, and atk and secondary over 0");
        }
        WeaponStat.ofLabel(secondaryStat);
        requireOptionalImagePath(icon, owner, "icon");
        if (materials == null) {
            throw new IllegalStateException(owner + " needs the materials of its ascensions");
        }
        requireText(effectName, MAX_EFFECT_NAME_LENGTH, owner, "an effectName");
        if (refinements.size() != MAX_REFINEMENT) {
            throw new IllegalStateException(owner + " needs the text of refinements 1 to " + MAX_REFINEMENT);
        }
        for (int index = 0; index < refinements.size(); index++) {
            RefinementData refinement = refinements.get(index);
            if (refinement.refinement() == null || refinement.refinement() != index + 1) {
                throw new IllegalStateException(owner + " needs the refinements in order, from 1 to " + MAX_REFINEMENT);
            }
            requireText(refinement.description(), owner, "a description for every refinement");
        }
    }

    public record RefinementData(Integer refinement, String description) {}
}
