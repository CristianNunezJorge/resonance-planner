package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.DamageCalculator.Attacker;
import com.resonanceplanner.catalog.DamageCalculator.Enemy;
import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.SkillLevel;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.common.error.FieldValidationException;
import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The stats of a character with everything it wears and unlocked (D156): weapon, echoes, sets, skills and chain. Only
 * the bonuses that are always on are counted. With an enemy also the damage of the moves. It never saves anything.
 */
@Service
@Transactional(readOnly = true)
public class BuildStatsService {

    private static final int MAIN_SLOT = 1;

    private final StatsLookup statsLookup;
    private final CharacterSkillRepository characterSkillRepository;
    private final ResonanceChainNodeRepository resonanceChainNodeRepository;
    private final GameRules gameRules;
    private final EchoStatCalculator echoStatCalculator;
    private final FixedBonusCalculator fixedBonusCalculator;
    private final DamageCalculator damageCalculator;

    public BuildStatsService(StatsLookup statsLookup, CharacterSkillRepository characterSkillRepository,
            ResonanceChainNodeRepository resonanceChainNodeRepository, GameRules gameRules,
            EchoStatCalculator echoStatCalculator, FixedBonusCalculator fixedBonusCalculator,
            DamageCalculator damageCalculator) {
        this.statsLookup = statsLookup;
        this.characterSkillRepository = characterSkillRepository;
        this.resonanceChainNodeRepository = resonanceChainNodeRepository;
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
        this.fixedBonusCalculator = fixedBonusCalculator;
        this.damageCalculator = damageCalculator;
    }

    // What the request says, with the rows of the catalog next to it
    private record EquippedWeapon(Weapon weapon, WeaponStats stats, Integer refinement) {}

    private record EquippedEcho(Echo echo, WornEcho worn) {}

    public BuildStatsResponse getBuildStats(String characterId, BuildStatsRequest request) {
        GameCharacter character = statsLookup.findCharacter(characterId);
        BaseStats base = statsLookup.baseStatsAt(character, request.level(), request.rank());
        Optional<EquippedWeapon> weapon = Optional.ofNullable(request.weapon()).map(worn -> equip(character, worn));
        List<EquippedEcho> echoes = equip(request.echoes());
        Map<Sonata, Integer> pieces = piecesOf(echoes);
        Map<CharacterSkill, Integer> skillLevels = skillLevelsOf(characterId, request);

        List<CountedBonus> counted = Stream.of(
                        weapon.flatMap(item -> fixedBonusOf(item, character.getElement())).stream(),
                        fixedBonusCalculator.ofSonatas(pieces).stream(),
                        fixedBonusOfMain(echoes, characterId).stream(),
                        fixedBonusCalculator.ofSkills(characterId, skillLevels).stream(),
                        fixedBonusCalculator.ofChain(characterId, activeNodesOf(characterId, request)).stream())
                .flatMap(Function.identity())
                .toList();
        List<StatBonus> gains = Stream.of(
                        weapon.map(BuildStatsService::secondaryOf).stream(),
                        echoes.stream().flatMap(item ->
                                echoStatCalculator.gainsOf(item.echo(), item.worn().toBuild()).stream()),
                        counted.stream().flatMap(bonus -> bonus.bonuses().stream()))
                .flatMap(Function.identity())
                .toList();
        int weaponAtk = weapon.map(item -> item.stats().atk()).orElse(0);
        BuildStats stats = BuildStats.of(base, gameRules.characterPercents(), weaponAtk, gains);
        List<MoveDamage> damage = request.enemy() == null ? null
                : damageOf(character, request, stats, weapon, skillLevels);
        return BuildStatsResponse.of(stats, counted, pieces, damage);
    }

    private List<MoveDamage> damageOf(GameCharacter character, BuildStatsRequest request, BuildStats stats,
            Optional<EquippedWeapon> weapon, Map<CharacterSkill, Integer> skillLevels) {
        Map<SkillType, Integer> mainSkills = new EnumMap<>(SkillType.class);
        Set<Integer> inherentSkills = new HashSet<>();
        skillLevels.forEach((skill, level) -> {
            if (skill.getType() == SkillType.INHERENT_SKILL) {
                if (level > 0) {
                    inherentSkills.add(skill.getPosition());
                }
            } else if (skill.getType() != SkillType.STAT_BONUS) {
                mainSkills.put(skill.getType(), level);
            }
        });
        BigDecimal allElementsBonus = weapon.filter(item -> item.refinement() != null)
                .map(item -> fixedBonusCalculator.allElementsBonusOf(item.weapon(), item.refinement()))
                .orElse(BigDecimal.ZERO);
        return damageCalculator.damageOf(
                new Attacker(character.getId(), character.getElement(), request.level(), stats, allElementsBonus,
                        mainSkills, inherentSkills, request.chainNodes()),
                new Enemy(request.enemy().level(), request.enemy().resistance()));
    }

    private EquippedWeapon equip(GameCharacter character, WornWeapon worn) {
        Weapon weapon = statsLookup.findWeapon(worn.weaponId());
        if (weapon.getWeaponType() != character.getWeaponType()) {
            throw new FieldValidationException("weapon.weaponId", "Questo personaggio non usa questo tipo di arma.");
        }
        WeaponStats stats = statsLookup.weaponStatsAt(weapon, worn.level(), worn.rank(), "weapon.level");
        return new EquippedWeapon(weapon, stats, worn.refinement());
    }

    private static StatBonus secondaryOf(EquippedWeapon item) {
        return new StatBonus(WeaponStat.ofLabel(item.weapon().getSecondaryStat()).stat(), item.stats().secondary());
    }

    private Optional<CountedBonus> fixedBonusOf(EquippedWeapon item, Element element) {
        return Optional.ofNullable(item.refinement())
                .flatMap(refinement -> fixedBonusCalculator.ofWeapon(item.weapon(), refinement, element));
    }

    private List<EquippedEcho> equip(List<WornEcho> worn) {
        Map<String, Echo> catalog = statsLookup.findEchoes(worn.stream().map(WornEcho::echoId).toList());
        List<EquippedEcho> echoes = worn.stream()
                .map(item -> new EquippedEcho(catalog.get(item.echoId()), item))
                .toList();
        requireNoProblems(problemsOf(echoes));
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

    private Optional<CountedBonus> fixedBonusOfMain(List<EquippedEcho> echoes, String characterId) {
        return echoes.stream()
                .filter(item -> Integer.valueOf(MAIN_SLOT).equals(item.worn().slot()))
                .findFirst()
                .flatMap(item -> fixedBonusCalculator.ofMainEcho(item.echo(), characterId));
    }

    private Map<CharacterSkill, Integer> skillLevelsOf(String characterId, BuildStatsRequest request) {
        if (request.skills().isEmpty()) {
            return Map.of();
        }
        Map<String, CharacterSkill> skills = characterSkillRepository.findByCharacterId(characterId).stream()
                .collect(Collectors.toMap(CharacterSkill::getId, Function.identity()));
        Map<String, String> problems = new LinkedHashMap<>();
        Map<CharacterSkill, Integer> levels = new LinkedHashMap<>();
        for (int index = 0; index < request.skills().size(); index++) {
            SkillLevel wanted = request.skills().get(index);
            CharacterSkill skill = skills.get(wanted.skillId());
            String prefix = "skills[" + index + "].";
            if (skill == null || !gameRules.hasLevels(skill.getType())) {
                problems.put(prefix + "skillId", "Questo personaggio non ha questa abilità, o non ha livelli.");
                continue;
            }
            int lowest = gameRules.lowestSkillLevel(skill.getType());
            int highest = gameRules.highestSkillLevel(skill.getType(), skill.getPosition(), request.rank());
            if (wanted.level() < lowest || wanted.level() > highest) {
                problems.put(prefix + "level", "Con questo grado di ascensione il livello va da " + lowest + " a "
                        + highest + ".");
            } else if (levels.put(skill, wanted.level()) != null) {
                problems.put(prefix + "skillId", "Questa abilità c'è due volte.");
            }
        }
        requireNoProblems(problems);
        return levels;
    }

    private List<ResonanceChainNode> activeNodesOf(String characterId, BuildStatsRequest request) {
        return request.chainNodes() == 0 ? List.of()
                : resonanceChainNodeRepository.findByCharacterIdOrderByPositionAsc(characterId).stream()
                        .filter(node -> node.getPosition() <= request.chainNodes())
                        .toList();
    }

    private static void requireNoProblems(Map<String, String> problems) {
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
    }
}
