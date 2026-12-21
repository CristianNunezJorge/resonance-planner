package com.resonanceplanner.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Weapons of the catalog, by readable id (D145). */
public interface WeaponRepository extends JpaRepository<Weapon, String> {

    List<Weapon> findAllByOrderByRarityDescNameAsc();

    // One query for the weapon and the texts of its refinements
    @EntityGraph(attributePaths = "refinements")
    Optional<Weapon> findWithRefinementsById(String id);
}
