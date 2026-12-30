package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.ConditionalEffects.Modifier;
import com.resonanceplanner.catalog.SkillDamage.Move;
import java.math.BigDecimal;

/**
 * Something that is on and changes the damage of some moves, but not the stats of the character (D156).
 *
 * @param scope says which moves; null for all of them
 * @param value in percent, with all its stacks; null for a COUNTS_AS
 */
public record DamageModifier(ModifierKind kind, Modifier scope, BigDecimal value) {

    boolean changes(Move move, Element element, AttackType attack) {
        return scope == null
                || (scope.element() == null || scope.element() == element)
                && (kind == ModifierKind.COUNTS_AS || scope.attack() == null || scope.attack() == attack)
                && (!scope.coordinated() || move.coordinated())
                && (scope.moves().isEmpty() || scope.moves().stream().anyMatch(group -> group.contains(move)));
    }
}
