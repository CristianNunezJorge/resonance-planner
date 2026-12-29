package com.resonanceplanner.user;

import com.resonanceplanner.catalog.GameRules;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * The range of the Union Level (D145). Used by the profile and by the guided setup, so the rule and its message exist
 * once. Which ranks a Union Level allows is a rule of the roster (RosterRules).
 */
@Component
public class UnionLevelRules {

    private final int maxUnionLevel;

    public UnionLevelRules(GameRules gameRules) {
        this.maxUnionLevel = gameRules.maxUnionLevel();
    }

    /** The message to show under the input if the value does not exist in the game; empty if it does. */
    public Optional<String> problem(int unionLevel) {
        if (unionLevel >= 1 && unionLevel <= maxUnionLevel) {
            return Optional.empty();
        }
        return Optional.of("Il livello Union va da 1 a " + maxUnionLevel + ".");
    }
}
