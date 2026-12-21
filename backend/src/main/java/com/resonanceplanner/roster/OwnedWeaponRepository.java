package com.resonanceplanner.roster;

import com.resonanceplanner.roster.RosterGoal.WeaponGoal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** The weapons of a user. It extends the bare Repository on purpose: every query here takes the user (D44). */
public interface OwnedWeaponRepository extends Repository<OwnedWeapon, Long> {

    OwnedWeapon save(OwnedWeapon weapon);

    // From the oldest
    List<OwnedWeapon> findAllByUserIdOrderByIdAsc(Long userId);

    Optional<OwnedWeapon> findByIdAndUserId(Long id, Long userId);

    Optional<OwnedWeapon> findByUserIdAndOwnedCharacterId(Long userId, Long ownedCharacterId);

    long countByUserId(Long userId);

    /** The weapons of the user with the rarity of the catalog, from the oldest. */
    @Query("""
            select new com.resonanceplanner.roster.OwnedWeaponRepository$OwnedWeaponGoal(o.ownedCharacterId, o.weaponId,
                w.rarity, o.currentLevel, o.currentRank, o.targetLevel, o.targetRank)
            from OwnedWeapon o join Weapon w on w.id = o.weaponId
            where o.userId = :userId
            order by o.id
            """)
    List<OwnedWeaponGoal> findGoals(@Param("userId") Long userId);

    /** Deletes with a single statement and returns how many rows it deleted (0 if the user has no such weapon). */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from OwnedWeapon o where o.userId = :userId and o.id = :id")
    int deleteOne(@Param("userId") Long userId, @Param("id") Long id);

    /** A weapon with the row of the roster that uses it, or null. */
    record OwnedWeaponGoal(Long ownedCharacterId, String weaponId, int rarity, int currentLevel, int currentRank,
            int targetLevel, int targetRank) {

        WeaponGoal goal() {
            return new WeaponGoal(weaponId, rarity, new Progress(currentLevel, currentRank, targetLevel, targetRank));
        }
    }
}
