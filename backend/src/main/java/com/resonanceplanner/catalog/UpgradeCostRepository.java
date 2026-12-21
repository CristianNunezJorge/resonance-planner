package com.resonanceplanner.catalog;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Upgrade costs; the startup loader replaces them all (D39). Every read loads the materials in the same query. */
public interface UpgradeCostRepository extends JpaRepository<UpgradeCost, Long> {

    /** Every cost of these characters and of these weapons; both lists can be empty. */
    @EntityGraph(attributePaths = "material")
    @Query("select c from UpgradeCost c where c.character.id in :characterIds or c.weapon.id in :weaponIds")
    List<UpgradeCost> findAllOf(@Param("characterIds") Collection<String> characterIds,
            @Param("weaponIds") Collection<String> weaponIds);

    // The id follows the order of the templates: by track, then by step
    @EntityGraph(attributePaths = "material")
    List<UpgradeCost> findAllByCharacterIdOrderByIdAsc(String characterId);

    @EntityGraph(attributePaths = "material")
    List<UpgradeCost> findAllByWeaponIdOrderByIdAsc(String weaponId);
}
