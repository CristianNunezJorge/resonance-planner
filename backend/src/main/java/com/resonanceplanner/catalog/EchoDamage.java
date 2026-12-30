package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.SkillDamage.Move;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * What the skill of an echo does when it is the main one, read from echo-damage.json at startup like SkillDamage (D33,
 * D156). The echoes that deal no damage are not here, and neither is the Physical damage: no character deals it.
 */
public record EchoDamage(@NotEmpty Map<String, @NotEmpty List<@NotNull @Valid EchoMove>> echoes) {

    /**
     * An attack of an echo.
     *
     * @param name what tells it from the other attacks of the same echo, null for the usual one
     * @param stat the one the multiplier is a part of, ATK when it is missing
     * @param attack the type of its damage, an Echo Skill when it is missing
     * @param onlyFor the only character that has it, null for everyone
     * @param notFor the character that has another one instead
     * @param multipliers one for each rarity of the echo, from the lowest
     */
    public record EchoMove(String name, @NotNull Element element, Stat stat, AttackType attack,
            String onlyFor, String notFor, @NotEmpty List<@NotNull MoveMultiplier> multipliers) {

        public EchoMove {
            stat = Objects.requireNonNullElse(stat, Stat.ATK);
            attack = Objects.requireNonNullElse(attack, AttackType.ECHO_SKILL);
        }

        private boolean isFor(String characterId) {
            return (onlyFor == null || onlyFor.equals(characterId)) && !characterId.equals(notFor);
        }

        private Move toMove(Echo echo, int rarity) {
            String fullName = name == null ? echo.getName() : echo.getName() + ": " + name;
            return new Move(null, fullName, MoveKind.DAMAGE, stat, attack, false, element,
                    List.of(multipliers.get(indexOf(multipliers, echo, rarity))), null);
        }
    }

    /** Where the value of a rarity is: the ones of an echo end with its highest rarity, some lack the lowest. */
    static int indexOf(List<?> values, Echo echo, int rarity) {
        return Math.max(0, values.size() - 1 - (echo.getMaxRarity() - rarity));
    }

    /** The attacks of an echo in the main slot, for the character that wears it. */
    public List<Move> movesOf(Echo echo, int rarity, String characterId) {
        return echoes.getOrDefault(echo.getId(), List.of()).stream()
                .filter(move -> move.isFor(characterId))
                .map(move -> move.toMove(echo, rarity))
                .toList();
    }

    /** Every character that an attack names. */
    public Collection<String> characterIds() {
        return echoes.values().stream()
                .flatMap(List::stream)
                .flatMap(move -> Stream.of(move.onlyFor(), move.notFor()))
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
    }
}
