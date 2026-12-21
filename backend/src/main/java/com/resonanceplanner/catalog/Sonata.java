package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** A sonata set of the echoes, with its effect for each number of pieces (D145). */
@Entity
@Table(name = "sonata")
public class Sonata {

    @Id
    private String id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private String name;

    private String icon;

    // Read-only side: the effects are written through SonataEffectRepository
    @OneToMany(mappedBy = "sonata")
    @OrderBy("pieces")
    private List<SonataEffect> effects = new ArrayList<>();

    protected Sonata() {
        // for JPA
    }

    public Sonata(String id, String gameId) {
        this.id = id;
        this.gameId = gameId;
    }

    /** Copies the values of the JSON file: used both for new and for existing sets (D39). */
    public void update(String name, String icon) {
        this.name = name;
        this.icon = icon;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getIcon() {
        return icon;
    }

    public List<SonataEffect> getEffects() {
        return Collections.unmodifiableList(effects);
    }
}
