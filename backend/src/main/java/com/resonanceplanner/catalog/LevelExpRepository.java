package com.resonanceplanner.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

/** EXP tables; the startup loader replaces them all (D39). */
public interface LevelExpRepository extends JpaRepository<LevelExp, Long> {
}
