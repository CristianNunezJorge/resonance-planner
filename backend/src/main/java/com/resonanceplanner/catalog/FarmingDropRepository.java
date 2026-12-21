package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Drops of the farming sources; the startup loader replaces them all (D39). */
public interface FarmingDropRepository extends JpaRepository<FarmingDrop, Long> {

    // The drops of one SOL3 phase with their materials, in one query: a calculation never needs the other phases (D145)
    @EntityGraph(attributePaths = "material")
    List<FarmingDrop> findAllBySol3PhaseOrderByIdAsc(int sol3Phase);

    @EntityGraph(attributePaths = "material")
    List<FarmingDrop> findAllByFarmingSourceIdAndSol3PhaseOrderByIdAsc(String farmingSourceId, int sol3Phase);
}
