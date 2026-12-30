package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.Equipment.EquippedEcho;
import com.resonanceplanner.catalog.Equipment.EquippedWeapon;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.SkillLevel;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import com.resonanceplanner.catalog.dto.EquippedBuild;
import com.resonanceplanner.common.error.FieldValidationException;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * Finds in the catalog what a request says that a character has on, and checks it with the rules of the game (D156).
 * The errors have the name of the field that is wrong.
 */
@Component
public class EquipmentReader {

    private final StatsLookup statsLookup;
    private final CharacterSkillRepository characterSkillRepository;
    private final ResonanceChainNodeRepository resonanceChainNodeRepository;
    private final GameRules gameRules;
    private final EchoStatCalculator echoStatCalculator;

    public EquipmentReader(StatsLookup statsLookup, CharacterSkillRepository characterSkillRepository,
            ResonanceChainNodeRepository resonanceChainNodeRepository, GameRules gameRules,
            EchoStatCalculator echoStatCalculator) {
        this.statsLookup = statsLookup;
        this.characterSkillRepository = characterSkillRepository;
        this.resonanceChainNodeRepository = resonanceChainNodeRepository;
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
    }

    public Equipment read(String characterId, EquippedBuild build) {
        GameCharacter character = statsLookup.findCharacter(characterId);
        BaseStats base = statsLookup.baseStatsAt(character, build.level(), build.rank());
        Optional<EquippedWeapon> weapon = Optional.ofNullable(build.weapon()).map(worn -> equip(character, worn));
        List<EquippedEcho> echoes = equip(build.echoes());
        List<CharacterSkill> skills = characterSkillRepository.findByCharacterId(characterId);
        return new Equipment(character, build.level(), base, weapon, echoes, piecesOf(echoes), skills,
                skillLevelsOf(skills, build), build.chainNodes(), activeNodesOf(characterId, build));
    }

    private EquippedWeapon equip(GameCharacter character, WornWeapon worn) {
        Weapon weapon = statsLookup.findWeapon(worn.weaponId());
        if (weapon.getWeaponType() != character.getWeaponType()) {
            throw new FieldValidationException("weapon.weaponId", "Questo personaggio non usa questo tipo di arma.");
        }
        WeaponStats stats = statsLookup.weaponStatsAt(weapon, worn.level(), worn.rank(), "weapon.level");
        return new EquippedWeapon(weapon, stats, worn.refinement());
    }

    private List<EquippedEcho> equip(List<WornEcho> worn) {
        Map<String, Echo> catalog = statsLookup.findEchoes(worn.stream().map(WornEcho::echoId).toList());
        List<EquippedEcho> echoes = worn.stream()
                .map(item -> new EquippedEcho(catalog.get(item.echoId()), item))
                .toList();
        FieldValidationException.throwIfAny(problemsOf(echoes));
        return echoes;
    }

    private Map<String, String> problemsOf(List<EquippedEcho> echoes) {
        Map<String, String> problems = new LinkedHashMap<>();
        Set<Integer> slots = new HashSet<>();
        int totalCost = 0;
        for (int index = 0; index < echoes.size(); index++) {
            Echo echo = echoes.get(index).echo();
            WornEcho worn = echoes.get(index).worn();
            String prefix = "echoes[" + index + "].";
            totalCost += echo.getCost();
            problems.putAll(statsLookup.echoProblems(prefix, echo, worn.toBuild()));
            if (worn.slot() != null && !slots.add(worn.slot())) {
                problems.put(prefix + "slot", "C'è già un eco in questo posto.");
            }
            if (worn.sonataId() != null && !echo.canHave(worn.sonataId())) {
                problems.put(prefix + "sonataId", "Questo eco non può avere questo set.");
            }
        }
        echoStatCalculator.costProblem(totalCost).ifPresent(problem -> problems.put("echoes", problem));
        return problems;
    }

    /** How many different echoes there are of each set: the same echo twice counts once, it is a rule of the game. */
    private static Map<Sonata, Integer> piecesOf(List<EquippedEcho> echoes) {
        Map<Sonata, Set<String>> idsBySonata = new LinkedHashMap<>();
        for (EquippedEcho item : echoes) {
            item.echo().getSonatas().stream()
                    .filter(sonata -> sonata.getId().equals(item.worn().sonataId()))
                    .forEach(sonata -> idsBySonata.computeIfAbsent(sonata, key -> new HashSet<>())
                            .add(item.echo().getId()));
        }
        Map<Sonata, Integer> pieces = new LinkedHashMap<>();
        idsBySonata.forEach((sonata, ids) -> pieces.put(sonata, ids.size()));
        return pieces;
    }

    private Map<CharacterSkill, Integer> skillLevelsOf(List<CharacterSkill> ofCharacter, EquippedBuild build) {
        Map<String, CharacterSkill> skills = ofCharacter.stream()
                .collect(Collectors.toMap(CharacterSkill::getId, Function.identity()));
        Map<String, String> problems = new LinkedHashMap<>();
        Map<CharacterSkill, Integer> levels = new LinkedHashMap<>();
        for (int index = 0; index < build.skills().size(); index++) {
            SkillLevel wanted = build.skills().get(index);
            CharacterSkill skill = skills.get(wanted.skillId());
            String prefix = "skills[" + index + "].";
            if (skill == null || !gameRules.hasLevels(skill.getType())) {
                problems.put(prefix + "skillId", "Questo personaggio non ha questa abilità, o non ha livelli.");
                continue;
            }
            int lowest = gameRules.lowestSkillLevel(skill.getType());
            int highest = gameRules.highestSkillLevel(skill.getType(), skill.getPosition(), build.rank());
            if (wanted.level() < lowest || wanted.level() > highest) {
                problems.put(prefix + "level", "Con questo grado di ascensione il livello va da " + lowest + " a "
                        + highest + ".");
            } else if (levels.put(skill, wanted.level()) != null) {
                problems.put(prefix + "skillId", "Questa abilità c'è due volte.");
            }
        }
        FieldValidationException.throwIfAny(problems);
        return levels;
    }

    private List<ResonanceChainNode> activeNodesOf(String characterId, EquippedBuild build) {
        return build.chainNodes() == 0 ? List.of()
                : resonanceChainNodeRepository.findByCharacterIdOrderByPositionAsc(characterId).stream()
                        .filter(node -> node.getPosition() <= build.chainNodes())
                        .toList();
    }
}
