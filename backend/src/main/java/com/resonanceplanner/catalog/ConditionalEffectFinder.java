package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.AvailableEffect.ModifierValue;
import com.resonanceplanner.catalog.ConditionalEffects.CharacterEffects;
import com.resonanceplanner.catalog.ConditionalEffects.Effect;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.ToIntFunction;
import org.springframework.stereotype.Component;

/** Which effects with a condition a character can have on, with what it wears and unlocked (D156). No database. */
@Component
public class ConditionalEffectFinder {

    private static final CharacterEffects NO_EFFECTS = new CharacterEffects(null, null, null);
    // Sets, skills and nodes have a single text: only weapons and echoes have one for each refinement or rarity
    private static final ToIntFunction<List<?>> ONLY_ONE = values -> 0;

    private final ConditionalEffects rules;

    public ConditionalEffectFinder(ConditionalEffects rules) {
        this.rules = rules;
    }

    /** Who is looking for its effects. */
    public record Owner(String characterId, int chainNodes) {}

    // The same for all the effects of a weapon, of a set, of a skill...
    private record Origin(String id, BonusSource source, String name, Integer number) {}

    public List<AvailableEffect> ofWeapon(Weapon weapon, int refinement, Owner owner) {
        return available(rules.weapons().get(weapon.getId()),
                new Origin("weapon." + weapon.getId(), BonusSource.WEAPON, weapon.getName(), null), owner,
                values -> refinement - 1);
    }

    /** What the sets can give, from the number of different echoes of each one. */
    public List<AvailableEffect> ofSonatas(Map<Sonata, Integer> pieces, Owner owner) {
        List<AvailableEffect> found = new ArrayList<>();
        pieces.forEach((sonata, count) -> rules.sonatas().getOrDefault(sonata.getId(), Map.of()).entrySet().stream()
                .filter(effects -> effects.getKey() <= count)
                .sorted(Map.Entry.comparingByKey())
                .forEach(effects -> found.addAll(available(effects.getValue(),
                        new Origin("sonata." + sonata.getId() + "." + effects.getKey(), BonusSource.SONATA,
                                sonata.getName(), effects.getKey()), owner, ONLY_ONE))));
        return found;
    }

    public List<AvailableEffect> ofMainEcho(Echo echo, int rarity, Owner owner) {
        return available(rules.mainEchoes().get(echo.getId()),
                new Origin("echo." + echo.getId(), BonusSource.MAIN_ECHO, echo.getName(), null), owner,
                values -> EchoDamage.indexOf(values, echo, rarity));
    }

    /** What the skills can give: the main ones always, the inherent ones only when they are unlocked. */
    public List<AvailableEffect> ofSkills(List<CharacterSkill> skills, Map<CharacterSkill, Integer> levels,
            Owner owner) {
        CharacterEffects own = effectsOf(owner);
        List<AvailableEffect> found = new ArrayList<>();
        skills.stream()
                .sorted(Comparator.comparing(CharacterSkill::getType).thenComparing(CharacterSkill::getPosition))
                .forEach(skill -> {
                    if (skill.getType() != SkillType.INHERENT_SKILL) {
                        found.addAll(available(own.skills().get(skill.getType()), new Origin(
                                "skill." + skill.getType(), BonusSource.MAIN_SKILL, skill.getName(), null), owner,
                                ONLY_ONE));
                    } else if (levels.getOrDefault(skill, 0) > 0) {
                        found.addAll(available(own.inherentSkills().get(skill.getPosition()), new Origin(
                                "inherent." + skill.getPosition(), BonusSource.INHERENT_SKILL, skill.getName(),
                                null), owner, ONLY_ONE));
                    }
                });
        return found;
    }

    public List<AvailableEffect> ofChain(List<ResonanceChainNode> activeNodes, Owner owner) {
        CharacterEffects own = effectsOf(owner);
        return activeNodes.stream()
                .flatMap(node -> available(own.chain().get(node.getPosition()),
                        new Origin("chain." + node.getPosition(), BonusSource.CHAIN_NODE, node.getName(),
                                node.getPosition()), owner, ONLY_ONE).stream())
                .toList();
    }

    // A character removed from the files stays in the database: it has no effects here, but its page still opens
    private CharacterEffects effectsOf(Owner owner) {
        return rules.characters().getOrDefault(owner.characterId(), NO_EFFECTS);
    }

    // The position of an effect in the file is part of its id, so the ones that do not count are skipped only here
    private static List<AvailableEffect> available(List<Effect> effects, Origin origin, Owner owner,
            ToIntFunction<List<?>> choice) {
        if (effects == null) {
            return List.of();
        }
        List<AvailableEffect> found = new ArrayList<>();
        for (int index = 0; index < effects.size(); index++) {
            Effect effect = effects.get(index);
            if (!effect.target().includesOwner() || !effect.isFor(owner.characterId(), owner.chainNodes())) {
                continue;
            }
            List<ModifierValue> modifiers = effect.modifiers().stream()
                    .map(modifier -> new ModifierValue(modifier,
                            modifier.values().isEmpty() ? null : chosen(modifier.values(), choice)))
                    .toList();
            found.add(new AvailableEffect(origin.id() + "." + (index + 1), origin.source(), origin.name(),
                    origin.number(), chosen(effect.texts(), choice), effect.target(),
                    effect.maxStacksWith(owner.chainNodes()), effect.always(), modifiers));
        }
        return found;
    }

    private static <T> T chosen(List<T> values, ToIntFunction<List<?>> choice) {
        return values.get(choice.applyAsInt(values));
    }
}
