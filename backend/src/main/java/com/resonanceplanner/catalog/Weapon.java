package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * A weapon of the catalog (D145). Its effect has a name and a text for each refinement from 1 to 5. Its stats are
 * the ones of level 1: GameRules knows the others (D156).
 */
@Entity
@Table(name = "weapon")
public class Weapon {

    @Id
    private String id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WeaponType weaponType;

    @Column(nullable = false)
    private Integer rarity;

    // As the game writes it, for example "Crit. Rate"
    private String secondaryStat;

    // Null only for a weapon that is no longer in the files
    @Embedded
    private WeaponStats baseStats;

    @Column(nullable = false)
    private String effectName;

    private String icon;

    // Read-only side: the refinements are written by the startup loader
    @OneToMany(mappedBy = "weapon")
    @OrderBy("refinement")
    private List<WeaponRefinement> refinements = new ArrayList<>();

    protected Weapon() {
        // for JPA
    }

    public Weapon(String id, String gameId) {
        this.id = id;
        this.gameId = gameId;
    }

    /** Copies the values of the JSON file: used both for new and for existing weapons (D39). */
    public void update(String name, WeaponType weaponType, int rarity, String secondaryStat, String effectName,
            String icon) {
        this.name = name;
        this.weaponType = weaponType;
        this.rarity = rarity;
        this.secondaryStat = secondaryStat;
        this.effectName = effectName;
        this.icon = icon;
    }

    /** The stats at level 1 (D156). */
    public void changeBaseStats(WeaponStats baseStats) {
        this.baseStats = baseStats;
    }

    public WeaponStats getBaseStats() {
        return baseStats;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public WeaponType getWeaponType() {
        return weaponType;
    }

    public Integer getRarity() {
        return rarity;
    }

    public String getSecondaryStat() {
        return secondaryStat;
    }

    public String getEffectName() {
        return effectName;
    }

    public String getIcon() {
        return icon;
    }

    public List<WeaponRefinement> getRefinements() {
        return Collections.unmodifiableList(refinements);
    }
}
