package com.resonanceplanner.roster;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A node of the skill tree of a character of the roster, with its level now and as a goal (D145). */
@Entity
@Table(name = "owned_skill")
public class OwnedSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long ownedCharacterId;

    @Column(nullable = false, updatable = false, length = 100)
    private String skillId;

    @Column(nullable = false)
    private int currentLevel;

    @Column(nullable = false)
    private int targetLevel;

    protected OwnedSkill() {
        // for JPA
    }

    public OwnedSkill(Long ownedCharacterId, String skillId, int currentLevel, int targetLevel) {
        this.ownedCharacterId = ownedCharacterId;
        this.skillId = skillId;
        this.currentLevel = currentLevel;
        this.targetLevel = targetLevel;
    }
}
