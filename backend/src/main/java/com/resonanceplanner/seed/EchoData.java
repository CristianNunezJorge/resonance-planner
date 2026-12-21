package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;
import static com.resonanceplanner.seed.DataChecks.requireBetween;
import static com.resonanceplanner.seed.DataChecks.requireId;
import static com.resonanceplanner.seed.DataChecks.requireOptionalImagePath;
import static com.resonanceplanner.seed.DataChecks.requireText;

import com.resonanceplanner.catalog.EchoClass;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * An echo of echoes.json (D145): the ids of its sonata sets, and the text of its skill for each rarity from minRarity to
 * maxRarity, in order.
 */
public record EchoData(String id, String name, Integer cost, EchoClass echoClass, Integer minRarity, Integer maxRarity,
        List<String> sonatas, List<SkillData> skills, String icon) {

    private static final Set<Integer> COSTS = Set.of(1, 3, 4);

    // The length of echo.name (V7)
    private static final int MAX_NAME_LENGTH = 100;

    public EchoData {
        sonatas = readOnly(sonatas);
        skills = readOnly(skills);
        String owner = "Echo '" + id + "'";
        requireId(id, owner);
        requireText(name, MAX_NAME_LENGTH, owner, "a name");
        if (cost == null || !COSTS.contains(cost)) {
            throw new IllegalStateException(owner + " needs a cost of 1, 3 or 4, found " + cost);
        }
        if (echoClass == null) {
            throw new IllegalStateException(owner + " needs an echoClass");
        }
        requireBetween(minRarity, 1, 5, owner, "a minRarity");
        requireBetween(maxRarity, minRarity, 5, owner, "a maxRarity");
        requireOptionalImagePath(icon, owner, "icon");
        if (sonatas.isEmpty() || new HashSet<>(sonatas).size() != sonatas.size()) {
            throw new IllegalStateException(owner + " needs at least one sonata, each at most once");
        }
        if (skills.size() != maxRarity - minRarity + 1) {
            throw new IllegalStateException(owner + " needs the text of its skill for every rarity from " + minRarity
                    + " to " + maxRarity);
        }
        for (int index = 0; index < skills.size(); index++) {
            SkillData skill = skills.get(index);
            if (skill.rarity() == null || skill.rarity() != minRarity + index) {
                throw new IllegalStateException(owner + " needs the skills in order of rarity, from " + minRarity
                        + " to " + maxRarity);
            }
            requireText(skill.description(), owner, "a description for every rarity");
        }
    }

    public record SkillData(Integer rarity, String description) {}
}
