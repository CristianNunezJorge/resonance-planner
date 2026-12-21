package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.MaterialCategory;
import java.util.Arrays;

/**
 * The lines of a need that are not materials of the catalog but EXP, in points (D112, point 2, D145): the potions, the
 * energy cores and the sealed tubes of the inventory all count on their line.
 */
public enum ExpLine {
    CHARACTER(ExpTrack.CHARACTER, "character-exp", "EXP personaggio", MaterialCategory.CHARACTER_EXP),
    WEAPON(ExpTrack.WEAPON, "weapon-exp", "EXP armi", MaterialCategory.WEAPON_EXP),
    ECHO(ExpTrack.ECHO, "echo-exp", "EXP eco", MaterialCategory.ECHO_EXP);

    private final ExpTrack track;
    private final String id;
    private final String label;
    private final MaterialCategory category;

    ExpLine(ExpTrack track, String id, String label, MaterialCategory category) {
        this.track = track;
        this.id = id;
        this.label = label;
        this.category = category;
    }

    public static ExpLine of(ExpTrack track) {
        return Arrays.stream(values())
                .filter(line -> line.track == track)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("No EXP line for " + track));
    }

    /** The line with this id, or null when the id is the one of a material. */
    static ExpLine ofId(String id) {
        return Arrays.stream(values()).filter(line -> line.id.equals(id)).findFirst().orElse(null);
    }

    /** The line where the materials of a category count, or null when they give no EXP. */
    static ExpLine ofCategory(MaterialCategory category) {
        return Arrays.stream(values()).filter(line -> line.category == category).findFirst().orElse(null);
    }

    public String id() {
        return id;
    }

    /** The name of the line, in Italian for the user. */
    public String label() {
        return label;
    }

    public MaterialCategory category() {
        return category;
    }
}
