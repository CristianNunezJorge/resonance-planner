package com.resonanceplanner.farming;

import java.util.HashMap;
import java.util.Map;

/**
 * What some goals need before the inventory (D112): the units of each material by id, Shell Credit included, and the
 * EXP in points by the id of its {@link ExpLine}. The quantities are {@code long} because they are summed (D108).
 */
public record Need(Map<String, Long> quantities) {

    public static final Need NONE = new Need(Map.of());

    public Need {
        quantities = Map.copyOf(quantities);
    }

    /** Two needs together; it never overflows in silence. */
    public Need plus(Need other) {
        Map<String, Long> sum = new HashMap<>(quantities);
        other.quantities.forEach((id, quantity) -> sum.merge(id, quantity, Math::addExact));
        return new Need(sum);
    }
}
