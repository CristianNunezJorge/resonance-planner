package com.resonanceplanner.roster;

import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * One of the five echoes of a character of the roster (D145): only rarity and levels, because the stats are random and
 * the materials do not depend on them.
 */
@Entity
@Table(name = "owned_echo")
public class OwnedEcho {

    /** How many echoes a character can wear. */
    public static final int SLOTS = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long ownedCharacterId;

    @Column(nullable = false)
    private int slot;

    @Column(nullable = false)
    private int rarity;

    @Column(nullable = false)
    private int currentLevel;

    @Column(nullable = false)
    private int targetLevel;

    protected OwnedEcho() {
        // for JPA
    }

    public OwnedEcho(Long ownedCharacterId, EchoGoal goal) {
        this.ownedCharacterId = ownedCharacterId;
        this.slot = goal.slot();
        this.rarity = goal.rarity();
        this.currentLevel = goal.currentLevel();
        this.targetLevel = goal.targetLevel();
    }

    public Long getOwnedCharacterId() {
        return ownedCharacterId;
    }

    public EchoGoal toGoal() {
        return new EchoGoal(slot, rarity, currentLevel, targetLevel);
    }
}
