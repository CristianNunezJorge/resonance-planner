package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** HP, ATK and DEF of a character without weapon and echoes (D154). */
@Embeddable
public record BaseStats(
        @Column(name = "base_hp") Integer hp,
        @Column(name = "base_atk") Integer atk,
        @Column(name = "base_def") Integer def) {}
