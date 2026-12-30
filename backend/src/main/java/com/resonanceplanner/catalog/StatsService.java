package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.EchoStatRulesResponse;
import com.resonanceplanner.catalog.dto.EchoStatsRequest;
import com.resonanceplanner.catalog.dto.EchoStatsResponse;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.WeaponStatValues;
import com.resonanceplanner.common.error.FieldValidationException;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The stats of a character, a weapon or an echo at the level that the user chooses (D156). It never saves anything. */
@Service
@Transactional(readOnly = true)
public class StatsService {

    private final StatsLookup statsLookup;
    private final EchoStatRules echoStatRules;
    private final EchoStatCalculator echoStatCalculator;

    public StatsService(StatsLookup statsLookup, EchoStatRules echoStatRules, EchoStatCalculator echoStatCalculator) {
        this.statsLookup = statsLookup;
        this.echoStatRules = echoStatRules;
        this.echoStatCalculator = echoStatCalculator;
    }

    public EchoStatRulesResponse getEchoStatRules() {
        return EchoStatRulesResponse.from(echoStatRules);
    }

    /** The base stats at any level (D156). A level and a rank that cannot be together are refused. */
    public StatValues getCharacterStats(String id, int level, int rank) {
        return StatValues.of(level, statsLookup.baseStatsAt(statsLookup.findCharacter(id), level, rank));
    }

    /** The stats of a weapon at any level (D156). A level and a rank that cannot be together are refused. */
    public WeaponStatValues getWeaponStats(String id, int level, int rank) {
        return WeaponStatValues.of(level, statsLookup.weaponStatsAt(statsLookup.findWeapon(id), level, rank, "level"));
    }

    /** The stats of an echo at its level and how good its substats are (D156). */
    public EchoStatsResponse getEchoStats(EchoStatsRequest request) {
        Echo echo = statsLookup.findEcho(request.echoId());
        EchoBuild build = request.toBuild();
        Map<String, String> problems = statsLookup.echoProblems("", echo, build);
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
        return EchoStatsResponse.of(echo, build, echoStatCalculator);
    }
}
