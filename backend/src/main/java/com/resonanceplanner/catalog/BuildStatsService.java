package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffectFinder.Owner;
import com.resonanceplanner.catalog.DamageCalculator.Attacker;
import com.resonanceplanner.catalog.DamageCalculator.Enemy;
import com.resonanceplanner.catalog.Equipment.EquippedWeapon;
import com.resonanceplanner.catalog.Loadout.Fighter;
import com.resonanceplanner.catalog.RotationCalculator.Performer;
import com.resonanceplanner.catalog.SkillDamage.Move;
import com.resonanceplanner.catalog.dto.BuildStatsRequest;
import com.resonanceplanner.catalog.dto.BuildStatsResponse;
import com.resonanceplanner.catalog.dto.BuildStatsResponse.Fight;
import com.resonanceplanner.catalog.dto.CompanionRequest;
import com.resonanceplanner.catalog.dto.RotationRequest;
import com.resonanceplanner.common.error.FieldValidationException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The stats of a character with everything it wears and unlocked (D156): weapon, echoes, sets, skills and chain. Only
 * the bonuses that are always on are counted. With an enemy also the damage of the moves and of a rotation, where who
 * plays switches on the effects with a condition, also the ones that its companions give. It never saves anything.
 */
@Service
@Transactional(readOnly = true)
public class BuildStatsService {

    private final EquipmentReader equipmentReader;
    private final GameRules gameRules;
    private final EchoStatCalculator echoStatCalculator;
    private final FixedBonusCalculator fixedBonusCalculator;
    private final ConditionalEffectFinder conditionalEffectFinder;
    private final EchoDamage echoDamage;
    private final DamageCalculator damageCalculator;
    private final RotationCalculator rotationCalculator;

    /** Another character of the team; "before" is right before the one that is calculated. */
    private record Companion(Equipment equipment, boolean entersBefore) {}

    public BuildStatsService(EquipmentReader equipmentReader, GameRules gameRules,
            EchoStatCalculator echoStatCalculator, FixedBonusCalculator fixedBonusCalculator,
            ConditionalEffectFinder conditionalEffectFinder, EchoDamage echoDamage, DamageCalculator damageCalculator,
            RotationCalculator rotationCalculator) {
        this.equipmentReader = equipmentReader;
        this.gameRules = gameRules;
        this.echoStatCalculator = echoStatCalculator;
        this.fixedBonusCalculator = fixedBonusCalculator;
        this.conditionalEffectFinder = conditionalEffectFinder;
        this.echoDamage = echoDamage;
        this.damageCalculator = damageCalculator;
        this.rotationCalculator = rotationCalculator;
    }

    public BuildStatsResponse getBuildStats(String characterId, BuildStatsRequest request) {
        Equipment equipment = equipmentReader.read(characterId, request);
        if (request.rotation() != null) {
            FieldValidationException.throwIfAny(request.rotation().problems());
        }
        List<CountedBonus> fixed = fixedBonusesOf(equipment);
        Performer performer = new Performer(attackerOf(equipment), loadoutOf(equipment, fixed),
                effectsInTeam(equipment, request.companions()));
        Fighter fighter = performer.withoutConditions();
        Optional<Fight> fight = Optional.ofNullable(request.enemy())
                .map(enemy -> new Enemy(enemy.level(), enemy.resistance()))
                .map(enemy -> fightOf(performer, fighter, enemy, request.rotation()));
        return BuildStatsResponse.of(fighter.stats(), withAlwaysOn(fixed, performer, fighter.stats()),
                equipment.pieces(), fight);
    }

    private List<CountedBonus> fixedBonusesOf(Equipment equipment) {
        GameCharacter character = equipment.character();
        return Stream.of(
                        equipment.weaponWithEffect().flatMap(item -> fixedBonusCalculator.ofWeapon(item.weapon(),
                                item.refinement(), character.getElement())).stream(),
                        fixedBonusCalculator.ofSonatas(equipment.pieces()).stream(),
                        equipment.mainEcho().flatMap(item ->
                                fixedBonusCalculator.ofMainEcho(item.echo(), character.getId())).stream(),
                        fixedBonusCalculator.ofSkills(character.getId(), equipment.skillLevels()).stream(),
                        fixedBonusCalculator.ofChain(character.getId(), equipment.activeNodes()).stream())
                .flatMap(Function.identity())
                .toList();
    }

    private Loadout loadoutOf(Equipment equipment, List<CountedBonus> fixed) {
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
        return new Loadout(equipment.base(), gameRules.characterPercents(), weaponAtk, gains,
                equipment.character().getElement(), allElementsBonus);
    }

    /** The effects that are also for the character that has them. */
    private List<AvailableEffect> ownEffectsOf(Equipment equipment) {
        return effectsOf(equipment).stream().filter(effect -> effect.target().includesOwner()).toList();
    }

    /** The effects of the character, and the ones that its companions give to it. */
    private List<AvailableEffect> effectsInTeam(Equipment equipment, List<CompanionRequest> requests) {
        List<AvailableEffect> own = ownEffectsOf(equipment);
        // Out of a team nobody knows who else is there, so an effect that needs someone stays
        if (requests == null) {
            return own;
        }
        List<Companion> companions = companionsOf(equipment.character().getId(), requests);
        List<AvailableEffect> effects = new ArrayList<>(possibleIn(own, elementsOf(companions)));
        for (Companion companion : companions) {
            List<Element> others = Stream.concat(Stream.of(equipment.character().getElement()),
                    elementsOf(companions.stream().filter(other -> other != companion).toList()).stream()).toList();
            effects.addAll(possibleIn(givenTo(equipment.character().getId(), companion), others));
        }
        return effects;
    }

    private static List<AvailableEffect> possibleIn(List<AvailableEffect> effects, List<Element> others) {
        return effects.stream().flatMap(effect -> effect.inTeamWith(others).stream()).toList();
    }

    private static List<Element> elementsOf(List<Companion> companions) {
        return companions.stream().map(companion -> companion.equipment().character().getElement()).toList();
    }

    private List<Companion> companionsOf(String characterId, List<CompanionRequest> requests) {
        requireTeam(characterId, requests);
        List<Companion> companions = new ArrayList<>();
        for (int index = 0; index < requests.size(); index++) {
            CompanionRequest request = requests.get(index);
            try {
                companions.add(new Companion(equipmentReader.read(request.characterId(), request),
                        request.entersBefore()));
            } catch (FieldValidationException exception) {
                throw exception.inside("companions[" + index + "].");
            }
        }
        return companions;
    }

    // What grows with a stat of the companion reads it with only its bonuses that are always on
    private List<AvailableEffect> givenTo(String characterId, Companion companion) {
        Equipment equipment = companion.equipment();
        Performer giver = new Performer(attackerOf(equipment), loadoutOf(equipment, fixedBonusesOf(equipment)),
                ownEffectsOf(equipment));
        BuildStats stats = giver.withoutConditions().stats();
        return effectsOf(equipment).stream()
                .filter(effect -> effect.rule().isGivenTo(characterId, companion.entersBefore()))
                .map(effect -> effect.givenBy(equipment.character().getId(), stats))
                .toList();
    }

    // A character is in a team once, and enters the field after one person
    private static void requireTeam(String characterId, List<CompanionRequest> companions) {
        Set<String> team = new HashSet<>(Set.of(characterId));
        Map<String, String> problems = new LinkedHashMap<>();
        boolean isAfterSomeone = false;
        for (int index = 0; index < companions.size(); index++) {
            CompanionRequest companion = companions.get(index);
            if (!team.add(companion.characterId())) {
                problems.put("companions[" + index + "].characterId", "Questo personaggio è già nella squadra.");
            }
            if (isAfterSomeone && companion.entersBefore()) {
                problems.put("companions[" + index + "].entersBefore", "Si entra in campo dopo una persona sola.");
            }
            isAfterSomeone |= companion.entersBefore();
        }
        FieldValidationException.throwIfAny(problems);
    }

    /** Every effect that the character has, for itself or for its companions. */
    private List<AvailableEffect> effectsOf(Equipment equipment) {
        Owner owner = new Owner(equipment.character().getId(), equipment.chainNodes());
        return Stream.of(
                        equipment.weaponWithEffect().map(item -> conditionalEffectFinder.ofWeapon(item.weapon(),
                                item.refinement(), owner)).orElse(List.of()),
                        conditionalEffectFinder.ofSonatas(equipment.pieces(), owner),
                        equipment.mainEcho().map(item -> conditionalEffectFinder.ofMainEcho(item.echo(),
                                item.worn().rarity(), owner)).orElse(List.of()),
                        conditionalEffectFinder.ofSkills(equipment.skills(), equipment.skillLevels(), owner),
                        conditionalEffectFinder.ofChain(equipment.activeNodes(), owner))
                .flatMap(List::stream)
                .toList();
    }

    private Attacker attackerOf(Equipment equipment) {
        GameCharacter character = equipment.character();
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
        return new Attacker(character.getId(), character.getElement(), equipment.level(), mainSkills, inherentSkills,
                equipment.chainNodes(), echoMoves);
    }

    private Fight fightOf(Performer performer, Fighter fighter, Enemy enemy, RotationRequest request) {
        List<MoveDamage> damage = damageCalculator.damageOf(performer.attacker(), fighter, enemy);
        Rotation written = request == null ? Rotation.EMPTY : request.toRotation();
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

    private static StatBonus secondaryOf(EquippedWeapon item) {
        return new StatBonus(WeaponStat.ofLabel(item.weapon().getSecondaryStat()).stat(), item.stats().secondary());
    }
}
