package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A character of the catalog (D17), with its icon. */
@Entity
@Table(name = "game_character")
public class GameCharacter {

    @Id
    private String id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Element element;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WeaponType weaponType;

    @Column(nullable = false)
    private Integer rarity;

    @Column(nullable = false)
    private String role;

    // Path of the icon in the frontend, for example "characters/jinhsi.webp" (D30)
    private String icon;

    // The same for the characters that share level and ascensions, like the four Rovers; null for the others (D147)
    @Column(length = 60)
    private String levelGroup;

    // At level 1; null only when the character is no longer in the files (D154)
    @Embedded
    private BaseStats baseStats;

    protected GameCharacter() {
        // for JPA
    }

    public GameCharacter(String id, String gameId) {
        this.id = id;
        this.gameId = gameId;
    }

    public void update(String name, Element element, WeaponType weaponType, Integer rarity, String role, String icon) {
        this.name = name;
        this.element = element;
        this.weaponType = weaponType;
        this.rarity = rarity;
        this.role = role;
        this.icon = icon;
    }

    public void changeLevelGroup(String levelGroup) {
        this.levelGroup = levelGroup;
    }

    public void changeBaseStats(BaseStats baseStats) {
        this.baseStats = baseStats;
    }

    public BaseStats getBaseStats() {
        return baseStats;
    }

    public String getLevelGroup() {
        return levelGroup;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Element getElement() {
        return element;
    }

    public WeaponType getWeaponType() {
        return weaponType;
    }

    public Integer getRarity() {
        return rarity;
    }

    public String getRole() {
        return role;
    }

    public String getIcon() {
        return icon;
    }

}
