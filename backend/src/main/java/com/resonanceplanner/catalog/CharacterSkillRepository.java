package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/** Nodes of the skill trees, by readable id; the startup loader updates them by id (D39, D145). */
public interface CharacterSkillRepository extends JpaRepository<CharacterSkill, String> {

    // The type is stored as text: the order of the game is given by the caller
    List<CharacterSkill> findByCharacterId(String characterId);
}
