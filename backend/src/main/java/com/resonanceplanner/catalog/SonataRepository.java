package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Sonata sets of the echoes, by readable id (D145). */
public interface SonataRepository extends JpaRepository<Sonata, String> {

    // One query for the sets and their effects, instead of one query per set
    @EntityGraph(attributePaths = "effects")
    List<Sonata> findAllByOrderByNameAsc();
}
