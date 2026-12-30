package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * A character with everything it has on, already checked against the rules of the game (D156).
 *
 * @param pieces how many different echoes there are of each set
 * @param chainNodes how many nodes are active
 */
public record Equipment(GameCharacter character, int level, BaseStats base, Optional<EquippedWeapon> weapon,
        List<EquippedEcho> echoes, Map<Sonata, Integer> pieces, List<CharacterSkill> skills,
        Map<CharacterSkill, Integer> skillLevels, int chainNodes, List<ResonanceChainNode> activeNodes) {

    private static final Integer MAIN_SLOT = 1;

    /** @param refinement null when nobody said it */
    public record EquippedWeapon(Weapon weapon, WeaponStats stats, Integer refinement) {}

    public record EquippedEcho(Echo echo, WornEcho worn) {}

    Optional<EquippedEcho> mainEcho() {
        return echoes.stream().filter(item -> MAIN_SLOT.equals(item.worn().slot())).findFirst();
    }

    /** The weapon, only when its refinement says how much its effect is worth. */
    Optional<EquippedWeapon> weaponWithEffect() {
        return weapon.filter(item -> item.refinement() != null);
    }
}
