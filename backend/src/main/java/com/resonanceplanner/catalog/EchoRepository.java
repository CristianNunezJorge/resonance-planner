package com.resonanceplanner.catalog;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Echoes of the catalog, by readable id (D145). */
public interface EchoRepository extends JpaRepository<Echo, String> {

    // One query for the echoes and their sets, instead of one query per echo
    @EntityGraph(attributePaths = "sonatas")
    List<Echo> findAllByOrderByCostDescNameAsc();

    @EntityGraph(attributePaths = "sonatas")
    List<Echo> findAllByIdIn(Collection<String> ids);

    // The sets are left to a second query: joining both would repeat every text of the skill once per set
    @EntityGraph(attributePaths = "skills")
    Optional<Echo> findWithSkillsById(String id);
}
