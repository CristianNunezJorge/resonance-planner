package com.resonanceplanner.catalog;

/** Element of a character; the frontend gives each one its colour (D65). */
public enum Element {
    AERO(Stat.AERO_DMG),
    ELECTRO(Stat.ELECTRO_DMG),
    FUSION(Stat.FUSION_DMG),
    GLACIO(Stat.GLACIO_DMG),
    HAVOC(Stat.HAVOC_DMG),
    SPECTRO(Stat.SPECTRO_DMG);

    private final Stat damageBonus;

    Element(Stat damageBonus) {
        this.damageBonus = damageBonus;
    }

    /** The bonus to the damage of this element (D156). */
    public Stat damageBonus() {
        return damageBonus;
    }
}
