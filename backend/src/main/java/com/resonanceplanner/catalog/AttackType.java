package com.resonanceplanner.catalog;

import java.util.Optional;

/** The type of the damage of a move, which decides the bonus it gets (D156): not always the one of its skill. */
public enum AttackType {
    BASIC_ATTACK(Stat.BASIC_ATTACK_DMG),
    HEAVY_ATTACK(Stat.HEAVY_ATTACK_DMG),
    RESONANCE_SKILL(Stat.RESONANCE_SKILL_DMG),
    RESONANCE_LIBERATION(Stat.RESONANCE_LIBERATION_DMG),
    // Nothing in the game increases only the Intro Skills
    INTRO_SKILL(null),
    OUTRO_SKILL(Stat.OUTRO_SKILL_DMG),
    ECHO_SKILL(Stat.ECHO_SKILL_DMG);

    private final Stat damageBonus;

    AttackType(Stat damageBonus) {
        this.damageBonus = damageBonus;
    }

    /** The bonus to the damage of this type, empty when there is none. */
    public Optional<Stat> damageBonus() {
        return Optional.ofNullable(damageBonus);
    }
}
