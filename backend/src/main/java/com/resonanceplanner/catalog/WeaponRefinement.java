package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** The text of the effect of a weapon at one refinement, from 1 to 5: only the numbers change (D145). */
@Entity
@Table(name = "weapon_refinement")
public class WeaponRefinement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "weapon_id")
    private Weapon weapon;

    @Column(nullable = false)
    private Integer refinement;

    @Column(nullable = false)
    private String description;

    protected WeaponRefinement() {
        // for JPA
    }

    public WeaponRefinement(Weapon weapon, int refinement, String description) {
        this.weapon = weapon;
        this.refinement = refinement;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public Integer getRefinement() {
        return refinement;
    }

    public String getDescription() {
        return description;
    }
}
