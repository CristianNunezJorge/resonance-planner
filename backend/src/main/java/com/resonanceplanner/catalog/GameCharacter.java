package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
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

/** A character of the catalog (D17), with its icon and the illustration behind its card (D142). */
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

    // Path of the illustration behind the card, for example "characters/banners/jinhsi.webp", and the point of it
    // (percent of width and height) that stays in view; all three null when the character has no illustration (D142)
    private String banner;

    // Named here: the default naming would write "banner_focusx", without the underscore before the last letter
    @Column(name = "banner_focus_x")
    private Integer bannerFocusX;

    @Column(name = "banner_focus_y")
    private Integer bannerFocusY;

    // Read-only side: the costs are written through AscensionCostRepository
    @OneToMany(mappedBy = "character")
    @OrderBy("toRank, id")
    private List<AscensionCost> ascensionCosts = new ArrayList<>();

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

    public void updateBanner(String banner, Integer bannerFocusX, Integer bannerFocusY) {
        this.banner = banner;
        this.bannerFocusX = bannerFocusX;
        this.bannerFocusY = bannerFocusY;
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

    public String getBanner() {
        return banner;
    }

    public Integer getBannerFocusX() {
        return bannerFocusX;
    }

    public Integer getBannerFocusY() {
        return bannerFocusY;
    }

    public List<AscensionCost> getAscensionCosts() {
        return Collections.unmodifiableList(ascensionCosts);
    }
}
