package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.AttackType;
import com.resonanceplanner.catalog.BonusSource;
import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.MoveDamage;
import com.resonanceplanner.catalog.MoveKind;
import com.resonanceplanner.catalog.SkillDamage.MoveIncrease;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.catalog.Stat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.util.List;

/** What a move of a character does to the enemy (D156). */
public record MoveDamageResponse(
        @Schema(description = "Per metterla in una rotazione", example = "12") String id,
        @Schema(description = "L'abilità della mossa; null per l'eco principale", nullable = true,
                example = "RESONANCE_LIBERATION") SkillType skill,
        @Schema(description = "Il nome nella scheda dell'abilità del gioco", example = "Skill DMG") String name,
        @Schema(description = "NOT_COUNTED = dipende dal combattimento: c'è il moltiplicatore, ma non il valore",
                example = "DAMAGE") MoveKind kind,
        @Schema(description = "Il tipo di attacco, che decide il bonus; null se non fa danni", nullable = true,
                example = "RESONANCE_LIBERATION") AttackType attack,
        @Schema(description = "true per gli attacchi coordinati, che hanno un bonus in più", example = "false")
        boolean coordinated,
        @Schema(description = "null se non fa danni", nullable = true, example = "SPECTRO") Element element,
        @Schema(description = "La statistica che usa: HP, ATK o DEF; null se non è contata", nullable = true,
                example = "ATK") Stat stat,
        @Schema(description = "Il livello dell'abilità; null per le Outro Skill e per gli eco", nullable = true,
                example = "10") Integer level,
        @Schema(description = "Il moltiplicatore scritto come nel gioco, senza gli aumenti",
                example = "499.81%+1166.22%") String multiplier,
        @Schema(description = "Gli aumenti sempre attivi del moltiplicatore, già contati")
        List<MoveIncreaseResponse> increases,
        @Schema(description = "Il danno senza critico, la cura o lo scudo; null se non è contato", nullable = true,
                example = "24404") Integer amount,
        @Schema(description = "Il danno con il critico, null se non fa danni", nullable = true, example = "36607")
        Integer crit,
        @Schema(description = "La media dei due secondo il Crit. Rate, null se non fa danni", nullable = true,
                example = "28956") Integer average) {

    public record MoveIncreaseResponse(
            @Schema(description = "INHERENT_SKILL o CHAIN_NODE", example = "CHAIN_NODE") BonusSource source,
            @Schema(description = "La posizione dell'abilità innata o del nodo", example = "5") int number,
            @Schema(description = "Quanto cresce il moltiplicatore, in percentuale di sé stesso; null se si somma",
                    nullable = true, example = "120") BigDecimal percent,
            @Schema(description = "Quanto si somma al moltiplicatore; null se è una percentuale", nullable = true,
                    example = "null") BigDecimal points) {

        static MoveIncreaseResponse from(MoveIncrease increase) {
            return increase.chainNode() == null
                    ? new MoveIncreaseResponse(BonusSource.INHERENT_SKILL, increase.inherentSkill(),
                            increase.percent(), increase.points())
                    : new MoveIncreaseResponse(BonusSource.CHAIN_NODE, increase.chainNode(), increase.percent(),
                            increase.points());
        }
    }

    public static MoveDamageResponse from(MoveDamage damage) {
        var move = damage.move();
        return new MoveDamageResponse(damage.id(), move.skill(), move.name(), move.kind(), damage.attack(),
                move.coordinated(), move.kind() == MoveKind.DAMAGE ? damage.element() : null, move.stat(),
                damage.level(), damage.multiplier().text(),
                damage.increases().stream().map(MoveIncreaseResponse::from).toList(),
                damage.amount(), damage.crit(), damage.average());
    }
}
