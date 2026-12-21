package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;
import static com.resonanceplanner.seed.DataChecks.requireId;
import static com.resonanceplanner.seed.DataChecks.requireOptionalImagePath;
import static com.resonanceplanner.seed.DataChecks.requireText;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** A sonata set of sonatas.json (D145), with its effect for each number of pieces: 1, 2, 3 or 5. */
public record SonataData(String id, String name, List<EffectData> effects, String icon) {

    private static final Set<Integer> PIECES = Set.of(1, 2, 3, 5);

    // The length of sonata.name (V7)
    private static final int MAX_NAME_LENGTH = 100;

    public SonataData {
        effects = readOnly(effects);
        String owner = "Sonata '" + id + "'";
        requireId(id, owner);
        requireText(name, MAX_NAME_LENGTH, owner, "a name");
        requireOptionalImagePath(icon, owner, "icon");
        if (effects.isEmpty()) {
            throw new IllegalStateException(owner + " needs at least one effect");
        }
        Set<Integer> seen = new HashSet<>();
        for (EffectData effect : effects) {
            if (effect.pieces() == null || !PIECES.contains(effect.pieces()) || !seen.add(effect.pieces())) {
                throw new IllegalStateException(owner + " needs pieces 1, 2, 3 or 5, each at most once, found "
                        + effect.pieces());
            }
            requireText(effect.description(), owner, "a description for every effect");
        }
    }

    public record EffectData(Integer pieces, String description) {}
}
