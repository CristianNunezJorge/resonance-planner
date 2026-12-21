package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** EXP needed to go from a level to the next one, the same for every character. */
@Entity
@Table(name = "level_exp")
public class LevelExp {

    @Id
    private Integer level;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private Integer expToNext;

    protected LevelExp() {
        // for JPA
    }

    public LevelExp(Integer level, String gameId) {
        this.level = level;
        this.gameId = gameId;
    }

    public void update(Integer expToNext) {
        this.expToNext = expToNext;
    }

    public Integer getLevel() {
        return level;
    }

    public Integer getExpToNext() {
        return expToNext;
    }
}
