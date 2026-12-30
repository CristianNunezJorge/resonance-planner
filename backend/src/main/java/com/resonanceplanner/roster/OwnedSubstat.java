package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import java.math.BigDecimal;

/** A substat of an echo of the user, in the table owned_echo_substat (D156). */
@Embeddable
record OwnedSubstat(
        @Enumerated(EnumType.STRING) @Column(nullable = false) Stat stat,
        @Column(nullable = false, precision = 5, scale = 1) BigDecimal value) {

    static OwnedSubstat from(StatBonus bonus) {
        return new OwnedSubstat(bonus.stat(), bonus.value());
    }

    StatBonus toBonus() {
        return new StatBonus(stat, value);
    }
}
