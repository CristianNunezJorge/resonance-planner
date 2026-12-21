package com.resonanceplanner.planner;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.Map;

/**
 * The claims of the weekly bosses still free while the planner works (D145): all the bosses share them, and they start
 * again every Monday. Like {@link NeedPool} it is the working state of one calculation, never shared.
 */
class WeeklyClaims {

    private final int perWeek;
    // The runs already placed, by the Monday of their week
    private final Map<LocalDate, Integer> taken;

    WeeklyClaims(int perWeek, Map<LocalDate, Integer> alreadyTaken) {
        this.perWeek = perWeek;
        this.taken = new HashMap<>(alreadyTaken);
    }

    static LocalDate mondayOf(LocalDate date) {
        return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    int left(LocalDate date) {
        return Math.max(0, perWeek - taken.getOrDefault(mondayOf(date), 0));
    }

    void use(LocalDate date, int runs) {
        taken.merge(mondayOf(date), runs, Integer::sum);
    }
}
