package com.resonanceplanner.catalog;

import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import java.util.Collection;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * What the calculations of the stats read from the catalog (D156): it refuses what does not exist, and the levels that
 * cannot go with a rank.
 */
@Component
public class StatsLookup {

    private final GameCharacterRepository gameCharacterRepository;
    private final WeaponRepository weaponRepository;
    private final EchoRepository echoRepository;
    private final GameRules gameRules;
    private final EchoStatCalculator echoStatCalculator;

    public StatsLookup(GameCharacterRepository gameCharacterRepository, WeaponRepository weaponRepository,
            EchoRepository echoRepository, GameRules gameRules, EchoStatCalculator echoStatCalculator) {
        this.gameCharacterRepository = gameCharacterRepository;
        this.weaponRepository = weaponRepository;
        this.echoRepository = echoRepository;
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
    }

    public GameCharacter findCharacter(String id) {
        return gameCharacterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Personaggio non trovato."));
    }

    public Weapon findWeapon(String id) {
        return weaponRepository.findById(id).orElseThrow(() -> new NotFoundException("Arma non trovata."));
    }

    public Echo findEcho(String id) {
        return echoRepository.findById(id).orElseThrow(() -> new NotFoundException("Eco non trovato."));
    }

    /** The echoes with these ids, with their sets. */
    public Map<String, Echo> findEchoes(Collection<String> ids) {
        Map<String, Echo> echoes = echoRepository.findAllByIdIn(ids).stream()
                .collect(Collectors.toMap(Echo::getId, Function.identity()));
        if (!echoes.keySet().containsAll(ids)) {
            throw new NotFoundException("Eco non trovato.");
        }
        return echoes;
    }

    public BaseStats baseStatsAt(GameCharacter character, int level, int rank) {
        if (!gameRules.isLevelOfRank(level, rank)) {
            throw new FieldValidationException("level", "Questo livello non esiste con questo grado di ascensione.");
        }
        if (character.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questo personaggio non sono disponibili.");
        }
        return gameRules.statsAt(character.getBaseStats(), level, rank);
    }

    /** @param levelField the name of the level in the request, for the message of the error */
    public WeaponStats weaponStatsAt(Weapon weapon, int level, int rank, String levelField) {
        if (!gameRules.isLevelOfWeaponRank(level, rank, weapon.getRarity())) {
            throw new FieldValidationException(levelField,
                    "Questa arma non ha questo livello con questo grado di ascensione.");
        }
        if (weapon.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questa arma non sono disponibili.");
        }
        return gameRules.weaponStatsAt(weapon.getBaseStats(), level, rank);
    }

    /**
     * Every wrong field of an echo with its message. The level first: the stats of a level that does not exist cannot
     * be checked.
     */
    public Map<String, String> echoProblems(String prefix, Echo echo, EchoBuild build) {
        if (!gameRules.echoMaxLevels().containsKey(build.rarity())) {
            return Map.of(prefix + "rarity", "La rarità di un eco va da 2 a 5.");
        }
        int highest = gameRules.maxLevel(ExpTrack.ECHO, build.rarity());
        if (build.level() < 0 || build.level() > highest) {
            return Map.of(prefix + "level", "Con questa rarità il livello va da 0 a " + highest + ".");
        }
        return echoStatCalculator.problems(prefix, echo, build);
    }
}
