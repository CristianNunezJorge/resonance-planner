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

/** The effect of a sonata set with a number of pieces: 2 and 5 for most sets, 3 or 1 for a few (D145). */
@Entity
@Table(name = "sonata_effect")
public class SonataEffect {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sonata_id")
    private Sonata sonata;

    @Column(nullable = false)
    private Integer pieces;

    @Column(nullable = false)
    private String description;

    protected SonataEffect() {
        // for JPA
    }

    public SonataEffect(Sonata sonata, int pieces, String description) {
        this.sonata = sonata;
        this.pieces = pieces;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public Integer getPieces() {
        return pieces;
    }

    public String getDescription() {
        return description;
    }
}
