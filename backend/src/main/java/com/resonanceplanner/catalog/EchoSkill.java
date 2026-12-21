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

/** The text of the skill of an echo at one rarity: only the numbers change (D145). */
@Entity
@Table(name = "echo_skill")
public class EchoSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "echo_id")
    private Echo echo;

    @Column(nullable = false)
    private Integer rarity;

    @Column(nullable = false)
    private String description;

    protected EchoSkill() {
        // for JPA
    }

    public EchoSkill(Echo echo, int rarity, String description) {
        this.echo = echo;
        this.rarity = rarity;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public Integer getRarity() {
        return rarity;
    }

    public String getDescription() {
        return description;
    }
}
