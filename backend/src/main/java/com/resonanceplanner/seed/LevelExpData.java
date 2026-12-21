package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;

import com.resonanceplanner.catalog.ExpTrack;
import java.util.List;

/**
 * An EXP table of level-exp.json (D145): the EXP from {@code firstLevel} to the next level, then one value for every
 * level. The rarity is missing for the characters.
 */
public record LevelExpData(ExpTrack track, Integer rarity, Integer firstLevel, List<Integer> expToNext) {

    public LevelExpData {
        expToNext = readOnly(expToNext);
        if (track == null || (rarity == null) != (track == ExpTrack.CHARACTER)) {
            throw new IllegalStateException("An EXP table needs a track, and a rarity unless it is of the characters:"
                    + " found track " + track + ", rarity " + rarity);
        }
        if (firstLevel == null || firstLevel != track.firstLevel()) {
            throw new IllegalStateException("The EXP table " + track + " must start from level " + track.firstLevel());
        }
    }

    /** The name of the table in the messages, for example "WEAPON 5". */
    String label() {
        return rarity == null ? track.name() : track + " " + rarity;
    }
}
