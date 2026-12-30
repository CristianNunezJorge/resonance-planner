package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.math.BigDecimal;

/** The ATK of a weapon and its secondary stat, in percent: 5.4 is 5.4% (D156). */
@Embeddable
public record WeaponStats(
        @Column(name = "base_atk") Integer atk,
        @Column(name = "base_secondary") BigDecimal secondary) {}
