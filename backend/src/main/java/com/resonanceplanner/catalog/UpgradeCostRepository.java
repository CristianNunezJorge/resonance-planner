package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Upgrade costs; the startup loader replaces them all (D39). Every read loads the materials in the same query. */
public interface UpgradeCostRepository extends JpaRepository<UpgradeCost, Long> {

    @EntityGraph(attributePaths = "material")
    List<UpgradeCost> findAllByTrackOrderByIdAsc(UpgradeTrack track);

    // The id follows the order of the templates: by track, then by step
    @EntityGraph(attributePaths = "material")
    List<UpgradeCost> findAllByCharacterIdOrderByIdAsc(String characterId);

    @EntityGraph(attributePaths = "material")
    List<UpgradeCost> findAllByWeaponIdOrderByIdAsc(String weaponId);
}
