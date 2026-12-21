package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.AscensionCost;
import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.ResonanceChainNode;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.catalog.WeaponType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** A character with the materials of each ascension (D34), the skills and the resonance chain (D145). */
public record CharacterDetailResponse(
        @Schema(example = "jinhsi") String id,
        @Schema(example = "Jinhsi") String name,
        @Schema(example = "SPECTRO") Element element,
        @Schema(example = "BROADBLADE") WeaponType weaponType,
        @Schema(description = "Stelle: 4 o 5", example = "5") Integer rarity,
        @Schema(example = "Main Damage Dealer") String role,
        @Schema(description = "Percorso dell'icona nel sito", example = "characters/jinhsi.webp") String icon,
        @Schema(description = "Percorso dell'illustrazione dietro la card; null se il personaggio non ce l'ha",
                example = "characters/banners/jinhsi.webp", nullable = true) String banner,
        @Schema(nullable = true, types = {"object", "null"}) BannerFocusResponse bannerFocus,
        List<AscensionResponse> ascensions,
        @Schema(description = "Nell'ordine del gioco, i bonus alle statistiche alla fine") List<SkillResponse> skills,
        @Schema(description = "I sei nodi, dal primo all'ultimo") List<ChainNodeResponse> resonanceChain) {

    // atLevel: the level at which this ascension is done, from the game rules (D27)
    public record AscensionResponse(
            @Schema(description = "Il grado che si raggiunge", example = "2") int toRank,
            @Schema(description = "Il livello in cui si fa l'ascensione", example = "40") Integer atLevel,
            List<CostResponse> costs) {}

    public record CostResponse(
            @Schema(example = "elegy-tacet-core") String materialId,
            @Schema(example = "Elegy Tacet Core") String materialName,
            @Schema(example = "3") int quantity) {

        static CostResponse from(AscensionCost cost) {
            return new CostResponse(cost.getMaterial().getId(), cost.getMaterial().getName(), cost.getQuantity());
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
                    example = "1") Integer maxLevel) {

        static SkillResponse from(CharacterSkill skill, GameRules gameRules) {
            return new SkillResponse(skill.getId(), skill.getType(), skill.getPosition(), skill.getName(),
                    skill.getDescription(), gameRules.maxSkillLevel(skill.getType()));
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
    public static CharacterDetailResponse from(GameCharacter character, List<CharacterSkill> skills,
            List<ResonanceChainNode> resonanceChain, GameRules gameRules) {
        // The costs arrive ordered by rank: group them, keeping the order
        Map<Integer, List<CostResponse>> costsByRank = new LinkedHashMap<>();
        for (AscensionCost cost : character.getAscensionCosts()) {
            costsByRank.computeIfAbsent(cost.getToRank(), rank -> new ArrayList<>()).add(CostResponse.from(cost));
        }
        List<AscensionResponse> ascensions = costsByRank.entrySet().stream()
                .map(entry -> new AscensionResponse(entry.getKey(), levelOf(entry.getKey(), gameRules.ascensionLevels()),
                        List.copyOf(entry.getValue())))
                .toList();
        return new CharacterDetailResponse(character.getId(), character.getName(), character.getElement(),
                character.getWeaponType(), character.getRarity(), character.getRole(), character.getIcon(),
                character.getBanner(), BannerFocusResponse.from(character), ascensions,
                skills.stream().map(skill -> SkillResponse.from(skill, gameRules)).toList(),
                resonanceChain.stream().map(ChainNodeResponse::from).toList());
    }

    // The ascension to rank 1 happens at the first ascension level, and so on
    private static Integer levelOf(int toRank, List<Integer> ascensionLevels) {
        return toRank >= 1 && toRank <= ascensionLevels.size() ? ascensionLevels.get(toRank - 1) : null;
    }
}
