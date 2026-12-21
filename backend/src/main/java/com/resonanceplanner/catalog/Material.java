package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A game material. The id is the readable identifier of the JSON files, such as "lf-howler-core" (D32). */
@Entity
@Table(name = "material")
public class Material {

    @Id
    private String id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MaterialCategory category;

    // Only for the EXP materials of characters, weapons and echoes
    private Integer exp;

    // The materials synthesized 3 to 1 (LF, MF, HF and FF Howler Core, for example) share a series; tier goes from 1
    // to 4. Both null for the others (D145)
    private String series;

    private Integer tier;

    private String icon;

    protected Material() {
        // for JPA
    }

    public Material(String id, String gameId) {
        this.id = id;
        this.gameId = gameId;
    }

    /** Copies the values of the JSON file: used both for new and for existing materials (D39). */
    public void update(String name, MaterialCategory category, Integer exp, String series, Integer tier, String icon) {
        this.name = name;
        this.category = category;
        this.exp = exp;
        this.series = series;
        this.tier = tier;
        this.icon = icon;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public MaterialCategory getCategory() {
        return category;
    }

    public Integer getExp() {
        return exp;
    }

    public String getSeries() {
        return series;
    }

    public Integer getTier() {
        return tier;
    }

    public String getIcon() {
        return icon;
    }
}
