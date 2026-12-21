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

/** One of the six nodes of the resonance chain of a character (D145). */
@Entity
@Table(name = "resonance_chain_node")
public class ResonanceChainNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "character_id")
    private GameCharacter character;

    // From 1 to 6, in the order they are activated
    @Column(nullable = false)
    private Integer position;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    protected ResonanceChainNode() {
        // for JPA
    }

    public ResonanceChainNode(GameCharacter character, int position, String name, String description) {
        this.character = character;
        this.position = position;
        this.name = name;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public GameCharacter getCharacter() {
        return character;
    }

    public Integer getPosition() {
        return position;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }
}
