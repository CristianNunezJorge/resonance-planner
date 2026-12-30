package com.resonanceplanner.catalog;

import com.fasterxml.jackson.annotation.JsonCreator;
import java.math.BigDecimal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The multiplier of a move at a level, written like in the game (D156): "9.79%*4+39.15%" are four hits and a stronger
 * one, "500+11.33%" are 500 points and a part of the stat.
 *
 * @param points the part that does not depend on the stat, only for healing and shields
 * @param percent the sum of all the hits
 */
public record MoveMultiplier(String text, BigDecimal points, BigDecimal percent) {

    private static final String HIT = "(\\d+(?:\\.\\d+)?)(%?)(?:\\*(\\d+))?";
    private static final Pattern ONE_HIT = Pattern.compile(HIT);
    private static final Pattern ALL_HITS = Pattern.compile(HIT + "(?:\\+" + HIT + ")*");

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public static MoveMultiplier parse(String text) {
        if (!ALL_HITS.matcher(text).matches()) {
            throw new IllegalArgumentException("Not a multiplier: " + text);
        }
        BigDecimal points = BigDecimal.ZERO;
        BigDecimal percent = BigDecimal.ZERO;
        Matcher hits = ONE_HIT.matcher(text);
        while (hits.find()) {
            BigDecimal times = hits.group(3) == null ? BigDecimal.ONE : new BigDecimal(hits.group(3));
            BigDecimal value = new BigDecimal(hits.group(1)).multiply(times);
            if (hits.group(2).isEmpty()) {
                points = points.add(value);
            } else {
                percent = percent.add(value);
            }
        }
        return new MoveMultiplier(text, points, percent);
    }
}
