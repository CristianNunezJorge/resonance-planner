package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * The skills of the characters of a user. It extends the bare Repository on purpose (D44): the reads take the user, and
 * the character of the other methods has already been read for that user.
 */
public interface OwnedSkillRepository extends Repository<OwnedSkill, Long> {

    void saveAll(Iterable<OwnedSkill> skills);

    /** The skills of every character of the user, with the type and position of the catalog. */
    @Query("""
            select new com.resonanceplanner.roster.OwnedSkillRepository$OwnedSkillGoal(s.ownedCharacterId, s.skillId,
                k.type, k.position, s.currentLevel, s.targetLevel)
            from OwnedSkill s
            join OwnedCharacter o on o.id = s.ownedCharacterId
            join CharacterSkill k on k.id = s.skillId
            where o.userId = :userId
            order by s.id
            """)
    List<OwnedSkillGoal> findGoals(@Param("userId") Long userId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from OwnedSkill s where s.ownedCharacterId = :ownedCharacterId")
    void deleteAllOf(@Param("ownedCharacterId") Long ownedCharacterId);

    /** A skill with the row of the roster it belongs to. */
    record OwnedSkillGoal(Long ownedCharacterId, String skillId, SkillType type, int position, int currentLevel,
            int targetLevel) {

        SkillGoal goal() {
            return new SkillGoal(skillId, type, position, currentLevel, targetLevel);
        }
    }
}
