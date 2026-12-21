package com.resonanceplanner.catalog;

/**
 * The games of the site (D145). Their rows in the game table are written by the migrations, not by the JSON loader,
 * because every table of the catalog points to them.
 */
public final class Games {

    /** Wuthering Waves: the JSON files of data/ are its catalog, and the admin manages its events. */
    public static final String WUTHERING_WAVES = "wuwa";

    private Games() {
        // only constants
    }
}
