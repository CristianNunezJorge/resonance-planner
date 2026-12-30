package com.resonanceplanner.roster;

import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** The echoes of the characters of a user, with the same rules as {@link OwnedSkillRepository} (D44). */
public interface OwnedEchoRepository extends Repository<OwnedEcho, Long> {

    void saveAll(Iterable<OwnedEcho> echoes);

    @Query("""
            select e from OwnedEcho e join OwnedCharacter o on o.id = e.ownedCharacterId
            where o.userId = :userId
            order by e.ownedCharacterId, e.slot
            """)
    List<OwnedEcho> findAllOf(@Param("userId") Long userId);

    // With the substats, in the same query: only for the pages that show them (D156)
    @Query("""
            select e from OwnedEcho e
            join OwnedCharacter o on o.id = e.ownedCharacterId
            left join fetch e.substats
            where o.userId = :userId
            order by e.ownedCharacterId, e.slot
            """)
    List<OwnedEcho> findAllWithSubstats(@Param("userId") Long userId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from OwnedEcho e where e.ownedCharacterId = :ownedCharacterId")
    void deleteAllOf(@Param("ownedCharacterId") Long ownedCharacterId);
}
