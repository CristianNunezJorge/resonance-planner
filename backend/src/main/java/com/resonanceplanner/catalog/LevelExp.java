package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** EXP needed to go from a level to the next one: the same for every character, by rarity for weapons and echoes. */
@Entity
@Table(name = "level_exp")
public class LevelExp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExpTrack track;

    // null for the characters
    private Integer rarity;

    @Column(nullable = false)
    private Integer level;

    @Column(nullable = false)
    private Integer expToNext;

    protected LevelExp() {
        // for JPA
    }

    public LevelExp(String gameId, ExpTrack track, Integer rarity, int level, int expToNext) {
        this.gameId = gameId;
        this.track = track;
        this.rarity = rarity;
        this.level = level;
        this.expToNext = expToNext;
    }

    public ExpTrack getTrack() {
        return track;
    }

    public Integer getRarity() {
        return rarity;
    }

    public Integer getLevel() {
        return level;
    }

    public Integer getExpToNext() {
        return expToNext;
    }
}
