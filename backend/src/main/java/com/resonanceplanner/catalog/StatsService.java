package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.catalog.dto.EchoStatRulesResponse;
import com.resonanceplanner.catalog.dto.EchoStatsRequest;
import com.resonanceplanner.catalog.dto.EchoStatsResponse;
import com.resonanceplanner.catalog.dto.EquippedStatValues;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.WeaponStatValues;
import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The stats of characters, weapons and echoes at the levels that the user chooses (D156). It never saves anything. */
@Service
@Transactional(readOnly = true)
public class StatsService {

    private final GameCharacterRepository gameCharacterRepository;
    private final WeaponRepository weaponRepository;
    private final EchoRepository echoRepository;
    private final GameRules gameRules;
    private final EchoStatRules echoStatRules;
    private final EchoStatCalculator echoStatCalculator;

    public StatsService(GameCharacterRepository gameCharacterRepository, WeaponRepository weaponRepository,
            EchoRepository echoRepository, GameRules gameRules, EchoStatRules echoStatRules,
            EchoStatCalculator echoStatCalculator) {
        this.gameCharacterRepository = gameCharacterRepository;
        this.weaponRepository = weaponRepository;
        this.echoRepository = echoRepository;
        this.gameRules = gameRules;
        this.echoStatRules = echoStatRules;
        this.echoStatCalculator = echoStatCalculator;
    }

    public EchoStatRulesResponse getEchoStatRules() {
        return EchoStatRulesResponse.from(echoStatRules);
    }

    /** The base stats at any level (D156). A level and a rank that cannot be together are refused. */
    public StatValues getCharacterStats(String id, int level, int rank) {
        return StatValues.of(level, baseStatsAt(findCharacter(id), level, rank));
    }

    /** The stats of a character at a level with a weapon at another (D156). The weapon must be of its type. */
    public EquippedStatValues getEquippedStats(String characterId, int level, int rank, String weaponId,
            int weaponLevel, int weaponRank) {
        GameCharacter character = findCharacter(characterId);
        Weapon weapon = findWeaponFor(character, weaponId, "weaponId");
        WeaponStats stats = weaponStatsAt(weapon, weaponLevel, weaponRank, "weaponLevel");
        return EquippedStatValues.from(BuildStats.of(baseStatsAt(character, level, rank),
                gameRules.characterPercents(), stats.atk(), List.of(secondaryOf(weapon, stats))));
    }

    /** The stats of an echo at its level and how good its substats are (D156). */
    public EchoStatsResponse getEchoStats(EchoStatsRequest request) {
        Echo echo = findEcho(request.echoId());
        EchoBuild build = request.toBuild();
        requireNoProblems(problemsOf("", echo, build));
        return EchoStatsResponse.of(echo, build, echoStatCalculator);
    }

    /** The stats of a character with a weapon and up to five echoes, all optional (D156). */
    public BuildStatsResponse getBuildStats(String characterId, BuildStatsRequest request) {
        GameCharacter character = findCharacter(characterId);
        BaseStats base = baseStatsAt(character, request.level(), request.rank());
        List<StatBonus> gains = new ArrayList<>(echoGainsOf(request.echoes()));
        int weaponAtk = 0;
        if (request.weapon() != null) {
            WornWeapon worn = request.weapon();
            Weapon weapon = findWeaponFor(character, worn.weaponId(), "weapon.weaponId");
            WeaponStats stats = weaponStatsAt(weapon, worn.level(), worn.rank(), "weapon.level");
            weaponAtk = stats.atk();
            gains.add(secondaryOf(weapon, stats));
        }
        return BuildStatsResponse.from(BuildStats.of(base, gameRules.characterPercents(), weaponAtk, gains));
    }

    private List<StatBonus> echoGainsOf(List<EchoStatsRequest> requests) {
        Map<String, String> problems = new LinkedHashMap<>();
        List<StatBonus> gains = new ArrayList<>();
        int totalCost = 0;
        for (int index = 0; index < requests.size(); index++) {
            Echo echo = findEcho(requests.get(index).echoId());
            EchoBuild build = requests.get(index).toBuild();
            Map<String, String> found = problemsOf("echoes[" + index + "].", echo, build);
            problems.putAll(found);
            totalCost += echo.getCost();
            if (found.isEmpty()) {
                gains.addAll(echoStatCalculator.gainsOf(echo, build));
            }
        }
        echoStatCalculator.costProblem(totalCost).ifPresent(problem -> problems.put("echoes", problem));
        requireNoProblems(problems);
        return gains;
    }

    // The level first: the stats of a level that does not exist cannot be checked
    private Map<String, String> problemsOf(String prefix, Echo echo, EchoBuild build) {
        if (!gameRules.echoMaxLevels().containsKey(build.rarity())) {
            return Map.of(prefix + "rarity", "La rarità di un eco va da 2 a 5.");
        }
        int highest = gameRules.maxLevel(ExpTrack.ECHO, build.rarity());
        if (build.level() < 0 || build.level() > highest) {
            return Map.of(prefix + "level", "Con questa rarità il livello va da 0 a " + highest + ".");
        }
        return echoStatCalculator.problems(prefix, echo, build);
    }

    private static void requireNoProblems(Map<String, String> problems) {
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
    }

    private static StatBonus secondaryOf(Weapon weapon, WeaponStats stats) {
        return new StatBonus(WeaponStat.ofLabel(weapon.getSecondaryStat()).stat(), stats.secondary());
    }

    private Echo findEcho(String id) {
        return echoRepository.findById(id).orElseThrow(() -> new NotFoundException("Eco non trovato."));
    }

    // weaponField is the name of the weapon in the request, for the message of the error
    private Weapon findWeaponFor(GameCharacter character, String weaponId, String weaponField) {
        Weapon weapon = findWeapon(weaponId);
        if (weapon.getWeaponType() != character.getWeaponType()) {
            throw new FieldValidationException(weaponField, "Questo personaggio non usa questo tipo di arma.");
        }
        return weapon;
    }

    private GameCharacter findCharacter(String id) {
        return gameCharacterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Personaggio non trovato."));
    }

    private BaseStats baseStatsAt(GameCharacter character, int level, int rank) {
        if (!gameRules.isLevelOfRank(level, rank)) {
            throw new FieldValidationException("level", "Questo livello non esiste con questo grado di ascensione.");
        }
        if (character.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questo personaggio non sono disponibili.");
        }
        return gameRules.statsAt(character.getBaseStats(), level, rank);
    }

    /** The stats of a weapon at any level (D156). A level and a rank that cannot be together are refused. */
    public WeaponStatValues getWeaponStats(String id, int level, int rank) {
        return WeaponStatValues.of(level, weaponStatsAt(findWeapon(id), level, rank, "level"));
    }

    private Weapon findWeapon(String id) {
        return weaponRepository.findById(id).orElseThrow(() -> new NotFoundException("Arma non trovata."));
    }

    // levelField is the name of the level in the request, for the message of the error
    private WeaponStats weaponStatsAt(Weapon weapon, int level, int rank, String levelField) {
        if (!gameRules.isLevelOfWeaponRank(level, rank, weapon.getRarity())) {
            throw new FieldValidationException(levelField,
                    "Questa arma non ha questo livello con questo grado di ascensione.");
        }
        if (weapon.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questa arma non sono disponibili.");
        }
        return gameRules.weaponStatsAt(weapon.getBaseStats(), level, rank);
    }
}
