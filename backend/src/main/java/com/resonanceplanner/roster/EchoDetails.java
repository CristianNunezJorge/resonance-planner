package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.EchoBuild;
import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.catalog.StatBonus;
import java.util.List;

/**
 * What the user wrote about an echo of a character, all optional (D156): which one, its set, its main stat and its
 * substats. The materials do not depend on it, so goals and planner do not read it.
 */
public record EchoDetails(String echoId, String sonataId, Stat mainStat, List<StatBonus> substats) {

    public EchoDetails {
        substats = List.copyOf(substats);
    }

    /** Without an echo the rest has no meaning: which stats are possible depends on it. */
    boolean isWithoutEcho() {
        return echoId == null && (sonataId != null || mainStat != null || !substats.isEmpty());
    }

    EchoBuild at(int rarity, int level) {
        return new EchoBuild(rarity, level, mainStat, substats);
    }
}
