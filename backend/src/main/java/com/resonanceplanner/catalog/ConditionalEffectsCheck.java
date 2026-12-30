package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffects.CharacterEffects;
import com.resonanceplanner.catalog.ConditionalEffects.Effect;
import com.resonanceplanner.catalog.ConditionalEffects.MoveGroup;
import com.resonanceplanner.catalog.SkillDamage.Move;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * Finds what conditional-effects.json and echo-damage.json say about something that does not exist (D156): a name with
 * a mistake would only make its effect disappear.
 */
@Component
public class ConditionalEffectsCheck {

    private final ConditionalEffects effects;
    private final EchoDamage echoDamage;
    private final SkillDamage skillDamage;

    public ConditionalEffectsCheck(ConditionalEffects effects, EchoDamage echoDamage, SkillDamage skillDamage) {
        this.effects = effects;
        this.echoDamage = echoDamage;
        this.skillDamage = skillDamage;
    }

    /** The ids and the names of moves that do not fit the catalog, empty when everything is right. */
    public Set<String> wrongNames(Collection<String> characterIds, Collection<String> weaponIds,
            Collection<String> sonataIds, Collection<String> echoIds) {
        Set<String> wrong = new TreeSet<>();
        addUnknown(wrong, effects.characters().keySet(), characterIds);
        addUnknown(wrong, effects.weapons().keySet(), weaponIds);
        addUnknown(wrong, effects.sonatas().keySet(), sonataIds);
        addUnknown(wrong, effects.mainEchoes().keySet(), echoIds);
        addUnknown(wrong, echoDamage.echoes().keySet(), echoIds);
        addUnknown(wrong, echoDamage.characterIds(), characterIds);
        allEffects().flatMap(effect -> Stream.of(effect.onlyFor(), effect.onlyTo()))
                .filter(Objects::nonNull)
                .forEach(named -> addUnknown(wrong, named, characterIds));
        effects.characters().forEach((id, own) -> effectsOf(own)
                .flatMap(effect -> effect.modifiers().stream())
                .flatMap(modifier -> modifier.moves().stream())
                .forEach(group -> addUnknownMoves(wrong, id, group)));
        return wrong;
    }

    private void addUnknownMoves(Set<String> wrong, String characterId, MoveGroup group) {
        List<String> names = skillDamage.movesOf(characterId).stream()
                .filter(move -> move.skill() == group.skill())
                .map(Move::name)
                .toList();
        if (names.isEmpty()) {
            wrong.add(characterId + ": " + group.skill());
        } else if (group.names() != null) {
            group.names().stream().filter(name -> !names.contains(name))
                    .forEach(name -> wrong.add(characterId + ": " + name));
        }
    }

    private Stream<Effect> allEffects() {
        return Stream.of(
                        effects.characters().values().stream().flatMap(ConditionalEffectsCheck::effectsOf),
                        effects.weapons().values().stream().flatMap(List::stream),
                        effects.sonatas().values().stream().map(Map::values).flatMap(Collection::stream)
                                .flatMap(List::stream),
                        effects.mainEchoes().values().stream().flatMap(List::stream))
                .flatMap(stream -> stream);
    }

    private static Stream<Effect> effectsOf(CharacterEffects own) {
        return Stream.of(own.skills().values(), own.inherentSkills().values(), own.chain().values())
                .flatMap(Collection::stream)
                .flatMap(List::stream);
    }

    private static void addUnknown(Set<String> wrong, Collection<String> ids, Collection<String> known) {
        ids.stream().filter(id -> !known.contains(id)).forEach(wrong::add);
    }
}
