package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/** Nodes of the resonance chains; the startup loader replaces them all (D39, D145). */
public interface ResonanceChainNodeRepository extends JpaRepository<ResonanceChainNode, Long> {

    List<ResonanceChainNode> findByCharacterIdOrderByPositionAsc(String characterId);
}
