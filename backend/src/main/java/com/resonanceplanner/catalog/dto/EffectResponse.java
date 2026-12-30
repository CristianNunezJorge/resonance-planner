package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.AttackType;
import com.resonanceplanner.catalog.AvailableEffect;
import com.resonanceplanner.catalog.AvailableEffect.ModifierValue;
import com.resonanceplanner.catalog.BonusSource;
import com.resonanceplanner.catalog.ConditionalEffects.Scaling;
import com.resonanceplanner.catalog.EffectTarget;
import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.ModifierKind;
import com.resonanceplanner.catalog.Stat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** An effect with a condition that the character can have on, its own or of a companion (D156). */
public record EffectResponse(
        @Schema(description = "Se lo dà un compagno, comincia con il suo identificativo",
                example = "weapon.ages-of-harvest.1") String id,
        @Schema(example = "WEAPON") BonusSource source,
        @Schema(description = "Il nome di chi lo dà", example = "Ages of Harvest") String name,
        @Schema(description = "I pezzi del set o il numero del nodo della catena; null per gli altri",
                nullable = true, example = "null") Integer number,
        @Schema(description = "Il testo del gioco, che dice anche la condizione",
                example = "Casting Intro Skill gives the equipper Ageless Marking, which gives 24% Resonance Skill "
                        + "DMG Bonus for 12s.") String text,
        @Schema(description = "Per chi è: SELF = solo chi ce l'ha, TEAM = tutta la squadra, OTHERS = tutti gli "
                + "altri, NEXT = solo chi entra in campo dopo", example = "SELF")
        EffectTarget target,
        @Schema(description = "Il compagno che lo dà; null se è del personaggio", nullable = true, example = "null")
        String giverId,
        @Schema(description = "Il modo di chi lo dà, se ne ha due che si escludono", nullable = true,
                example = "null") String mode,
        @Schema(description = "Gli effetti con lo stesso gruppo non si sommano: conta solo il più forte. null se è "
                + "l'unico", nullable = true, example = "null") String group,
        @Schema(description = "Quante volte può contare insieme", example = "1") int maxStacks,
        @Schema(description = "true se non ha una condizione: è già contato e non si accende", example = "false")
        boolean isAlwaysOn,
        @Schema(description = "Che cosa cambia") List<ModifierResponse> modifiers) {

    public record ModifierResponse(
            @Schema(example = "STAT") ModifierKind kind,
            @Schema(description = "La statistica che cresce, solo per STAT", nullable = true,
                    example = "RESONANCE_SKILL_DMG") Stat stat,
            @Schema(description = "Solo per questo tipo di attacco; per COUNTS_AS è il tipo che la mossa diventa",
                    nullable = true, example = "null") AttackType attack,
            @Schema(description = "Solo per questo elemento", nullable = true, example = "null") Element element,
            @Schema(description = "true se vale solo per alcune mosse, quelle nel testo", example = "false")
            boolean isForSomeMoves,
            @Schema(description = "Il valore di una volta: in percentuale, o in punti per HP, ATK e DEF; null per "
                    + "COUNTS_AS", nullable = true, example = "24") BigDecimal value,
            @Schema(description = "La statistica con cui il valore cresce, null se è fisso", nullable = true,
                    example = "null") Stat growsWith,
            @Schema(description = "Il massimo di un valore che cresce, null se è fisso", nullable = true,
                    example = "null") BigDecimal max) {

        static ModifierResponse from(ModifierValue item) {
            var modifier = item.modifier();
            Scaling scaling = modifier.scaling();
            return new ModifierResponse(modifier.kind(), modifier.stat(), modifier.attack(), modifier.element(),
                    !modifier.moves().isEmpty(), item.value(), scaling == null ? null : scaling.stat(),
                    scaling == null ? null : scaling.max());
        }
    }

    static List<EffectResponse> from(List<AvailableEffect> effects) {
        Map<String, Long> sizes = effects.stream()
                .collect(Collectors.groupingBy(AvailableEffect::group, Collectors.counting()));
        return effects.stream()
                .map(effect -> from(effect, sizes.get(effect.group()) > 1 ? effect.group() : null))
                .toList();
    }

    private static EffectResponse from(AvailableEffect effect, String group) {
        return new EffectResponse(effect.id(), effect.source(), effect.name(), effect.number(), effect.text(),
                effect.target(), effect.giverId(), effect.rule().mode(), group, effect.maxStacks(),
                effect.isAlwaysOn(), effect.modifiers().stream().map(ModifierResponse::from).toList());
    }
}
