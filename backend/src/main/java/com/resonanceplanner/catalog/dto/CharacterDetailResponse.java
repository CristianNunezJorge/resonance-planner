package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.BaseStats;
import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.FixedBonusCalculator;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.ResonanceChainNode;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.catalog.UpgradeCost;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.catalog.WeaponType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;
import java.util.List;

/** A character with the materials of each ascension (D34) and skill level, the skills and the resonance chain (D145). */
public record CharacterDetailResponse(
        @Schema(example = "jinhsi") String id,
        @Schema(example = "Jinhsi") String name,
        @Schema(example = "SPECTRO") Element element,
        @Schema(example = "BROADBLADE") WeaponType weaponType,
        @Schema(description = "Stelle: 4 o 5", example = "5") Integer rarity,
        @Schema(example = "Main Damage Dealer") String role,
        @Schema(description = "Percorso dell'icona nel sito", example = "characters/jinhsi.webp") String icon,
        @Schema(description = "Le statistiche di base, senza arma ed eco", nullable = true,
                types = {"object", "null"}) StatsResponse stats,
        List<AscensionResponse> ascensions,
        @Schema(description = "I costi delle abilità, per tipo e per livello") List<SkillCostResponse> skillCosts,
        @Schema(description = "Nell'ordine del gioco, i bonus alle statistiche alla fine") List<SkillResponse> skills,
        @Schema(description = "I sei nodi, dal primo all'ultimo") List<ChainNodeResponse> resonanceChain) {

    /** The stats at the two ends of the levels (D154). */
    public record StatsResponse(StatValues levelOne, StatValues maxLevel) {

        static StatsResponse of(BaseStats base, GameRules gameRules) {
            return base == null ? null
                    : new StatsResponse(StatValues.of(1, base),
                            StatValues.of(gameRules.maxLevel(), gameRules.statsAtMaxLevel(base)));
        }
    }

    /**
     * The cost of a step of the skill tree (D145). MAIN_SKILL is the cost of one skill, the same for the five with ten
     * levels; STAT_BONUS the cost of one bonus, the same for the four.
     */
    public record SkillCostResponse(
            @Schema(example = "MAIN_SKILL") UpgradeTrack track,
            @Schema(description = "Il livello che si raggiunge; per INHERENT_SKILL il numero dell'abilità",
                    example = "7") int step,
            @Schema(description = "Il grado di ascensione che serve", example = "5") int minRank,
            List<CostResponse> costs) {

        static List<SkillCostResponse> listOf(List<UpgradeCost> costs, GameRules gameRules) {
            return Arrays.stream(UpgradeTrack.values())
                    .filter(UpgradeTrack::isSkill)
                    .flatMap(track -> AscensionResponse.byStep(ofTrack(costs, track)).entrySet().stream()
                            .map(entry -> new SkillCostResponse(track, entry.getKey(),
                                    gameRules.minRankOf(track, entry.getKey()), entry.getValue())))
                    .toList();
        }
    }

    public record SkillResponse(
            @Schema(example = "jinhsi-inherent-skill-1") String id,
            @Schema(example = "INHERENT_SKILL") SkillType type,
            @Schema(description = "Il numero tra le abilità dello stesso tipo", example = "1") Integer position,
            @Schema(description = "null per i bonus alle statistiche", nullable = true,
                    example = "Radiant Surge") String name,
            @Schema(description = "null per i bonus alle statistiche", nullable = true,
                    example = "Jinhsi's Spectro DMG Bonus is increased by 20%.") String description,
            @Schema(description = "null per le abilità senza livelli, come la Outro Skill", nullable = true,
                    example = "1") Integer maxLevel,
            @Schema(description = "Solo per i bonus alle statistiche: quanto danno ai livelli 1 e 2",
                    nullable = true) List<StatValue> statByLevel) {

        static SkillResponse from(CharacterSkill skill, GameRules gameRules, FixedBonusCalculator fixedBonuses) {
            return new SkillResponse(skill.getId(), skill.getType(), skill.getPosition(), skill.getName(),
                    skill.getDescription(), gameRules.maxSkillLevel(skill.getType()),
                    skill.getType() == SkillType.STAT_BONUS ? statByLevelOf(skill, fixedBonuses) : null);
        }

        private static List<StatValue> statByLevelOf(CharacterSkill skill, FixedBonusCalculator fixedBonuses) {
            return fixedBonuses.ofStatNode(skill.getCharacter().getId(), skill.getPosition()).stream()
                    .map(StatValue::from)
                    .toList();
        }
    }

    public record ChainNodeResponse(
            @Schema(description = "Da 1 a 6", example = "1") Integer position,
            @Schema(example = "Abyssal Ascension") String name,
            @Schema(example = "Testo dell'effetto, in inglese come nel gioco") String description) {

        static ChainNodeResponse from(ResonanceChainNode node) {
            return new ChainNodeResponse(node.getPosition(), node.getName(), node.getDescription());
        }
    }

    /** The skills and the nodes must already be in the order to show. */
    public static CharacterDetailResponse from(GameCharacter character, List<UpgradeCost> costs,
            List<CharacterSkill> skills, List<ResonanceChainNode> resonanceChain, GameRules gameRules,
            FixedBonusCalculator fixedBonuses) {
        return new CharacterDetailResponse(character.getId(), character.getName(), character.getElement(),
                character.getWeaponType(), character.getRarity(), character.getRole(), character.getIcon(),
                StatsResponse.of(character.getBaseStats(), gameRules),
                AscensionResponse.listOf(ofTrack(costs, UpgradeTrack.CHARACTER_ASCENSION), gameRules.ascensionLevels()),
                SkillCostResponse.listOf(costs, gameRules),
                skills.stream().map(skill -> SkillResponse.from(skill, gameRules, fixedBonuses)).toList(),
                resonanceChain.stream().map(ChainNodeResponse::from).toList());
    }

    private static List<UpgradeCost> ofTrack(List<UpgradeCost> costs, UpgradeTrack track) {
        return costs.stream().filter(cost -> cost.getTrack() == track).toList();
    }
}
