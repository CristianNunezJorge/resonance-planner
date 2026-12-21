package com.resonanceplanner.seed;

import java.util.List;
import java.util.regex.Pattern;

/**
 * Checks shared by the records of the JSON files in data/ (D26): a mistake stops the startup with a message that
 * names the entry, before anything reaches the database.
 */
final class DataChecks {

    // A readable id, such as "lf-howler-core" (D32): lowercase letters and digits, words joined by hyphens
    private static final Pattern ID = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    // The length of the id columns of the catalog (V1, V7)
    private static final int MAX_ID_LENGTH = 60;

    // A path of an image in the frontend's public/ folder, such as "characters/banners/jinhsi.webp" (D142)
    private static final Pattern IMAGE_PATH = Pattern.compile("(?:[a-z0-9-]+/)+[a-z0-9-]+\\.webp");

    // The length of the image columns (V1, V5, V7)
    static final int MAX_PATH_LENGTH = 200;

    private DataChecks() {}

    /** Lists missing from a file become empty and read-only. */
    static <T> List<T> readOnly(List<T> list) {
        return list == null ? List.of() : List.copyOf(list);
    }

    static boolean isImagePath(String path) {
        return path.length() <= MAX_PATH_LENGTH && IMAGE_PATH.matcher(path).matches();
    }

    static void requireId(String id, String owner) {
        if (id == null || id.length() > MAX_ID_LENGTH || !ID.matcher(id).matches()) {
            throw new IllegalStateException(owner + " needs an id of lowercase letters, digits and hyphens, at most "
                    + MAX_ID_LENGTH + " characters");
        }
    }

    /** A name or a description: not empty, and not longer than its column when it has a limit. */
    static void requireText(String value, int maxLength, String owner, String field) {
        if (value == null || value.isBlank() || value.length() > maxLength) {
            throw new IllegalStateException(owner + " needs " + field + ", at most " + maxLength + " characters");
        }
    }

    /** A long text, stored in a column without a limit. */
    static void requireText(String value, String owner, String field) {
        requireText(value, Integer.MAX_VALUE, owner, field);
    }

    static void requireOptionalText(String value, int maxLength, String owner, String field) {
        if (value != null) {
            requireText(value, maxLength, owner, field);
        }
    }

    static void requireOptionalImagePath(String path, String owner, String field) {
        if (path != null && !isImagePath(path)) {
            throw new IllegalStateException(owner + " has " + field + " '" + path + "': use a .webp file of public/,"
                    + " lowercase letters, digits and hyphens, at most " + MAX_PATH_LENGTH + " characters");
        }
    }

    static void requireBetween(Integer value, int min, int max, String owner, String field) {
        if (value == null || value < min || value > max) {
            throw new IllegalStateException(owner + " needs " + field + " from " + min + " to " + max + ", found " + value);
        }
    }
}
