package com.resonanceplanner.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

/** Texts of the weapon effects; the startup loader replaces them all (D39, D145). */
public interface WeaponRefinementRepository extends JpaRepository<WeaponRefinement, Long> {}
