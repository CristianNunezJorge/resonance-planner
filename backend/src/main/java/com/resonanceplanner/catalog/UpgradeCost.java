package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * One material of one upgrade of a character or of a weapon (D145): the ascension to rank 1 of Jinhsi needs 5000 Shell
 * Credit, for example. The loader writes these rows from the templates of upgrade-costs.json.
 */
@Entity
@Table(name = "upgrade_cost")
public class UpgradeCost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Exactly one of character and weapon is set
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "character_id")
    private GameCharacter character;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "weapon_id")
    private Weapon weapon;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UpgradeTrack track;

    // The rank reached (ascensions), the level reached (MAIN_SKILL, STAT_BONUS) or the skill number (INHERENT_SKILL)
    @Column(nullable = false)
    private Integer step;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id")
    private Material material;

    @Column(nullable = false)
    private Integer quantity;

    protected UpgradeCost() {
        // for JPA
    }

    private UpgradeCost(GameCharacter character, Weapon weapon, UpgradeTrack track, int step, Material material,
            int quantity) {
        this.character = character;
        this.weapon = weapon;
        this.track = track;
        this.step = step;
        this.material = material;
        this.quantity = quantity;
    }

    public static UpgradeCost ofCharacter(GameCharacter character, UpgradeTrack track, int step, Material material,
            int quantity) {
        return new UpgradeCost(character, null, track, step, material, quantity);
    }

    public static UpgradeCost ofWeapon(Weapon weapon, int step, Material material, int quantity) {
        return new UpgradeCost(null, weapon, UpgradeTrack.WEAPON_ASCENSION, step, material, quantity);
    }

    public Long getId() {
        return id;
    }

    public GameCharacter getCharacter() {
        return character;
    }

    public Weapon getWeapon() {
        return weapon;
    }

    public UpgradeTrack getTrack() {
        return track;
    }

    public Integer getStep() {
        return step;
    }

    public Material getMaterial() {
        return material;
    }

    public Integer getQuantity() {
        return quantity;
    }
}
