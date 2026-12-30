package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffectFinder.Owner;
import com.resonanceplanner.catalog.DamageCalculator.Attacker;
import com.resonanceplanner.catalog.DamageCalculator.Enemy;
import com.resonanceplanner.catalog.Loadout.Fighter;
import com.resonanceplanner.catalog.RotationCalculator.Performer;
import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.SkillLevel;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.catalog.dto.BuildStatsResponse.Fight;
import com.resonanceplanner.common.error.FieldValidationException;
import java.math.BigDecimal;
import java.util.Comparator;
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
 * the bonuses that are always on are counted. With an enemy also the damage of the moves and of a rotation, where who
 * plays switches on the effects with a condition. It never saves anything.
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
    private final ConditionalEffectFinder conditionalEffectFinder;
    private final EchoDamage echoDamage;
    private final DamageCalculator damageCalculator;
    private final RotationCalculator rotationCalculator;

    public BuildStatsService(StatsLookup statsLookup, CharacterSkillRepository characterSkillRepository,
            ResonanceChainNodeRepository resonanceChainNodeRepository, GameRules gameRules,
            EchoStatCalculator echoStatCalculator, FixedBonusCalculator fixedBonusCalculator,
            ConditionalEffectFinder conditionalEffectFinder, EchoDamage echoDamage, DamageCalculator damageCalculator,
            RotationCalculator rotationCalculator) {
        this.statsLookup = statsLookup;
        this.characterSkillRepository = characterSkillRepository;
        this.resonanceChainNodeRepository = resonanceChainNodeRepository;
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
        this.fixedBonusCalculator = fixedBonusCalculator;
        this.conditionalEffectFinder = conditionalEffectFinder;
        this.echoDamage = echoDamage;
        this.damageCalculator = damageCalculator;
        this.rotationCalculator = rotationCalculator;
    }

    // What the request says, with the rows of the catalog next to it
    private record EquippedWeapon(Weapon weapon, WeaponStats stats, Integer refinement) {}

    private record EquippedEcho(Echo echo, WornEcho worn) {}

    /** Everything that the character has on, with the levels of its skills and the active nodes of its chain. */
    private record Equipment(Optional<EquippedWeapon> weapon, List<EquippedEcho> echoes, Map<Sonata, Integer> pieces,
            List<CharacterSkill> skills, Map<CharacterSkill, Integer> skillLevels, List<ResonanceChainNode> nodes) {

        Optional<EquippedEcho> mainEcho() {
            return echoes.stream()
                    .filter(item -> Integer.valueOf(MAIN_SLOT).equals(item.worn().slot()))
                    .findFirst();
        }

        /** The weapon, only when its refinement says how much its effect is worth. */
        Optional<EquippedWeapon> weaponWithEffect() {
            return weapon.filter(item -> item.refinement() != null);
        }
    }

    public BuildStatsResponse getBuildStats(String characterId, BuildStatsRequest request) {
        GameCharacter character = statsLookup.findCharacter(characterId);
        BaseStats base = statsLookup.baseStatsAt(character, request.level(), request.rank());
        Equipment equipment = equip(character, request);
        if (request.rotation() != null) {
            requireNoProblems(request.rotation().problems());
        }

        List<CountedBonus> fixed = fixedBonusesOf(character, equipment);
        Performer performer = new Performer(attackerOf(character, request, equipment),
                loadoutOf(character, base, equipment, fixed), effectsOf(character, request, equipment));
        Fighter fighter = performer.withoutConditions();
        Optional<Fight> fight = Optional.ofNullable(request.enemy())
                .map(enemy -> new Enemy(enemy.level(), enemy.resistance()))
                .map(enemy -> fightOf(performer, fighter, enemy, request));
        return BuildStatsResponse.of(fighter.stats(), withAlwaysOn(fixed, performer, fighter.stats()),
                equipment.pieces(), fight);
    }

    private Equipment equip(GameCharacter character, BuildStatsRequest request) {
        Optional<EquippedWeapon> weapon = Optional.ofNullable(request.weapon()).map(worn -> equip(character, worn));
        List<EquippedEcho> echoes = equip(request.echoes());
        List<CharacterSkill> skills = characterSkillRepository.findByCharacterId(character.getId());
        return new Equipment(weapon, echoes, piecesOf(echoes), skills, skillLevelsOf(skills, request),
                activeNodesOf(character.getId(), request));
    }

    private List<CountedBonus> fixedBonusesOf(GameCharacter character, Equipment equipment) {
        return Stream.of(
                        equipment.weaponWithEffect().flatMap(item -> fixedBonusCalculator.ofWeapon(item.weapon(),
                                item.refinement(), character.getElement())).stream(),
                        fixedBonusCalculator.ofSonatas(equipment.pieces()).stream(),
                        equipment.mainEcho().flatMap(item ->
                                fixedBonusCalculator.ofMainEcho(item.echo(), character.getId())).stream(),
                        fixedBonusCalculator.ofSkills(character.getId(), equipment.skillLevels()).stream(),
                        fixedBonusCalculator.ofChain(character.getId(), equipment.nodes()).stream())
                .flatMap(Function.identity())
                .toList();
    }

    private Loadout loadoutOf(GameCharacter character, BaseStats base, Equipment equipment,
            List<CountedBonus> fixed) {
        List<StatBonus> gains = Stream.of(
                        equipment.weapon().map(BuildStatsService::secondaryOf).stream(),
                        equipment.echoes().stream().flatMap(item ->
                                echoStatCalculator.gainsOf(item.echo(), item.worn().toBuild()).stream()),
                        fixed.stream().flatMap(bonus -> bonus.bonuses().stream()))
                .flatMap(Function.identity())
                .toList();
        int weaponAtk = equipment.weapon().map(item -> item.stats().atk()).orElse(0);
        BigDecimal allElementsBonus = equipment.weaponWithEffect()
                .map(item -> fixedBonusCalculator.allElementsBonusOf(item.weapon(), item.refinement()))
                .orElse(BigDecimal.ZERO);
        return new Loadout(base, gameRules.characterPercents(), weaponAtk, gains, character.getElement(),
                allElementsBonus);
    }

    private List<AvailableEffect> effectsOf(GameCharacter character, BuildStatsRequest request,
            Equipment equipment) {
        Owner owner = new Owner(character.getId(), request.chainNodes());
        return Stream.of(
                        equipment.weaponWithEffect().map(item -> conditionalEffectFinder.ofWeapon(item.weapon(),
                                item.refinement(), owner)).orElse(List.of()),
                        conditionalEffectFinder.ofSonatas(equipment.pieces(), owner),
                        equipment.mainEcho().map(item -> conditionalEffectFinder.ofMainEcho(item.echo(),
                                item.worn().rarity(), owner)).orElse(List.of()),
                        conditionalEffectFinder.ofSkills(equipment.skills(), equipment.skillLevels(), owner),
                        conditionalEffectFinder.ofChain(equipment.nodes(), owner))
                .flatMap(List::stream)
                .toList();
    }

    private Attacker attackerOf(GameCharacter character, BuildStatsRequest request, Equipment equipment) {
        Map<SkillType, Integer> mainSkills = new EnumMap<>(SkillType.class);
        Set<Integer> inherentSkills = new HashSet<>();
        equipment.skillLevels().forEach((skill, level) -> {
            if (skill.getType() == SkillType.INHERENT_SKILL) {
                if (level > 0) {
                    inherentSkills.add(skill.getPosition());
                }
            } else if (skill.getType() != SkillType.STAT_BONUS) {
                mainSkills.put(skill.getType(), level);
            }
        });
        List<Move> echoMoves = equipment.mainEcho()
                .map(item -> echoDamage.movesOf(item.echo(), item.worn().rarity(), character.getId()))
                .orElse(List.of());
        return new Attacker(character.getId(), character.getElement(), request.level(), mainSkills, inherentSkills,
                request.chainNodes(), echoMoves);
    }

    private Fight fightOf(Performer performer, Fighter fighter, Enemy enemy, BuildStatsRequest request) {
        List<MoveDamage> damage = damageCalculator.damageOf(performer.attacker(), fighter, enemy);
        Rotation written = request.rotation() == null ? Rotation.EMPTY : request.rotation().toRotation();
        Rotation rotation = written.orWith(RotationCalculator.everyMoveOnce(damage));
        return new Fight(damage, rotationCalculator.damageOf(rotation, performer, enemy), performer.effects());
    }

    // Some bonuses have no condition but grow with a stat, so their value is known only at the end
    private static List<CountedBonus> withAlwaysOn(List<CountedBonus> fixed, Performer performer, BuildStats stats) {
        Stream<CountedBonus> alwaysOn = performer.effects().stream()
                .filter(AvailableEffect::isAlwaysOn)
                .map(effect -> new CountedBonus(effect.source(), effect.name(), effect.number(),
                        Loadout.bonusesOf(effect.withStacks(1), stats)))
                .filter(bonus -> !bonus.bonuses().isEmpty());
        return Stream.concat(fixed.stream(), alwaysOn).sorted(Comparator.comparing(CountedBonus::source)).toList();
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

    private Map<CharacterSkill, Integer> skillLevelsOf(List<CharacterSkill> ofCharacter, BuildStatsRequest request) {
        Map<String, CharacterSkill> skills = ofCharacter.stream()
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
