package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.FixedBonuses.CharacterBonuses;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * Which bonuses are always on for a character with what it wears (D156), with no database. The parts of the effects
 * that have a condition are not here: only who plays knows if it is met.
 */
@Component
public class FixedBonusCalculator {

    private static final CharacterBonuses NO_BONUSES = new CharacterBonuses(List.of(), null, null);

    private final FixedBonuses rules;

    public FixedBonusCalculator(FixedBonuses rules) {
        this.rules = rules;
    }

    /** What the weapon gives at its refinement, from 1 to 5. */
    public Optional<CountedBonus> ofWeapon(Weapon weapon, int refinement, Element element) {
        List<StatBonus> bonuses = rules.weapons().getOrDefault(weapon.getId(), List.of()).stream()
                .map(bonus -> new StatBonus(statFor(bonus.stat(), element), bonus.values().get(refinement - 1)))
                .toList();
        return counted(BonusSource.WEAPON, weapon.getName(), null, bonuses);
    }

    /** The part of the bonuses of the weapon that is worth for every element, in percent: only weapons have one. */
    public BigDecimal allElementsBonusOf(Weapon weapon, int refinement) {
        return rules.weapons().getOrDefault(weapon.getId(), List.of()).stream()
                .filter(bonus -> bonus.stat() == Stat.ALL_ELEMENTS_DMG)
                .map(bonus -> bonus.values().get(refinement - 1))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /** What the sets give, from the number of different echoes of each one. */
    public List<CountedBonus> ofSonatas(Map<Sonata, Integer> pieces) {
        List<CountedBonus> found = new ArrayList<>();
        pieces.forEach((sonata, count) -> rules.sonatas().getOrDefault(sonata.getId(), Map.of()).entrySet().stream()
                .filter(effect -> effect.getKey() <= count)
                .sorted(Map.Entry.comparingByKey())
                .forEach(effect -> found.add(new CountedBonus(BonusSource.SONATA, sonata.getName(), effect.getKey(),
                        effect.getValue()))));
        return found;
    }

    /** What the echo in the main slot gives: the same at every rarity. */
    public Optional<CountedBonus> ofMainEcho(Echo echo, String characterId) {
        List<StatBonus> bonuses = rules.mainEchoes().getOrDefault(echo.getId(), List.of()).stream()
                .filter(bonus -> bonus.isFor(characterId))
                .map(bonus -> new StatBonus(bonus.stat(), bonus.value()))
                .toList();
        return counted(BonusSource.MAIN_ECHO, echo.getName(), null, bonuses);
    }

    /** What the skill tree gives, from the level of each skill: the four stat bonuses count as a single one. */
    public List<CountedBonus> ofSkills(String characterId, Map<CharacterSkill, Integer> levels) {
        Map<Integer, List<StatBonus>> inherentSkills = bonusesOf(characterId).inherentSkills();
        List<CountedBonus> found = new ArrayList<>();
        List<StatBonus> statNodes = new ArrayList<>();
        levels.forEach((skill, level) -> {
            if (level > 0 && skill.getType() == SkillType.INHERENT_SKILL) {
                counted(BonusSource.INHERENT_SKILL, skill.getName(), null,
                        inherentSkills.getOrDefault(skill.getPosition(), List.of())).ifPresent(found::add);
            } else if (level > 0 && skill.getType() == SkillType.STAT_BONUS) {
                ofStatNode(characterId, skill.getPosition()).stream().skip(level - 1L).findFirst()
                        .ifPresent(statNodes::add);
            }
        });
        counted(BonusSource.STAT_BONUS, null, null, statNodes).ifPresent(found::add);
        return found;
    }

    /** What a stat bonus of the skill tree gives, level by level. */
    public List<StatBonus> ofStatNode(String characterId, int position) {
        return bonusesOf(characterId).statNodes().stream().skip(position - 1L).limit(1)
                .flatMap(stat -> rules.statNodeValues().get(stat).stream().map(value -> new StatBonus(stat, value)))
                .toList();
    }

    /** What the active nodes of the resonance chain give. */
    public List<CountedBonus> ofChain(String characterId, List<ResonanceChainNode> activeNodes) {
        Map<Integer, List<StatBonus>> chain = bonusesOf(characterId).chain();
        return activeNodes.stream()
                .map(node -> counted(BonusSource.CHAIN_NODE, node.getName(), node.getPosition(),
                        chain.getOrDefault(node.getPosition(), List.of())))
                .flatMap(Optional::stream)
                .toList();
    }

    // A character removed from the files stays in the database: it has no bonuses here, but its page still opens
    private CharacterBonuses bonusesOf(String characterId) {
        return rules.characters().getOrDefault(characterId, NO_BONUSES);
    }

    // "All-Attribute" is worth the element of the character; the few moves of another one are in DamageCalculator
    private static Stat statFor(Stat stat, Element element) {
        return stat == Stat.ALL_ELEMENTS_DMG ? element.damageBonus() : stat;
    }

    // The same stat twice becomes one bonus, empty when there is nothing to count
    private static Optional<CountedBonus> counted(BonusSource source, String name, Integer number,
            List<StatBonus> bonuses) {
        if (bonuses.isEmpty()) {
            return Optional.empty();
        }
        Map<Stat, BigDecimal> totals = new EnumMap<>(Stat.class);
        bonuses.forEach(bonus -> totals.merge(bonus.stat(), bonus.value(), BigDecimal::add));
        List<StatBonus> together = totals.entrySet().stream()
                .map(total -> new StatBonus(total.getKey(), total.getValue()))
                .toList();
        return Optional.of(new CountedBonus(source, name, number, together));
    }
}
