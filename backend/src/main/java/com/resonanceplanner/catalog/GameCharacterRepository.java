package com.resonanceplanner.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/** Characters of the catalog, by readable id. */
public interface GameCharacterRepository extends JpaRepository<GameCharacter, String> {

    List<GameCharacter> findAllByOrderByNameAsc();

    /** The few characters that share their levels with others, like the Rovers (D147). */
    List<GameCharacter> findAllByLevelGroupIsNotNull();
}
