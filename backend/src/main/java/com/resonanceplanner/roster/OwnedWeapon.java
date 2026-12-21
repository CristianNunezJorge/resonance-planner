package com.resonanceplanner.roster;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * A weapon of a user, with level and rank now and as a goal (D145). More copies of the same weapon are different rows.
 * The character that uses it is a row of the roster, or null.
 */
@Entity
@Table(name = "owned_weapon")
public class OwnedWeapon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long userId;

    @Column(nullable = false, updatable = false, length = 60)
    private String weaponId;

    private Long ownedCharacterId;

    @Column(nullable = false)
    private int refinement;

    @Column(nullable = false)
    private int currentLevel;

    @Column(nullable = false)
    private int currentRank;

    @Column(nullable = false)
    private int targetLevel;

    @Column(nullable = false)
    private int targetRank;

    protected OwnedWeapon() {
        // for JPA
    }

    public OwnedWeapon(Long userId, String weaponId, Long ownedCharacterId, int refinement, Progress progress) {
        this.userId = userId;
        this.weaponId = weaponId;
        change(ownedCharacterId, refinement, progress);
    }

    public void change(Long ownedCharacterId, int refinement, Progress progress) {
        this.ownedCharacterId = ownedCharacterId;
        this.refinement = refinement;
        this.currentLevel = progress.currentLevel();
        this.currentRank = progress.currentRank();
        this.targetLevel = progress.targetLevel();
        this.targetRank = progress.targetRank();
    }

    public Long getId() {
        return id;
    }

    public String getWeaponId() {
        return weaponId;
    }

    public Long getOwnedCharacterId() {
        return ownedCharacterId;
    }

    public int getRefinement() {
        return refinement;
    }

    public Progress getProgress() {
        return new Progress(currentLevel, currentRank, targetLevel, targetRank);
    }
}
