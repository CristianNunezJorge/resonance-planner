package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;
import static com.resonanceplanner.seed.DataChecks.requireText;

import com.resonanceplanner.catalog.SkillType;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * The skills and the resonance chain of a character, in character-skills.json (D145). The position of a skill is its
 * place among the skills of the same type, in the order of the file; the chain is in the order of activation. Stat
 * bonuses are not in the file: the loader creates them from the game rules, because the wiki does not name them.
 */
public record CharacterSkillsData(String characterId, List<SkillData> skills, List<ChainNodeData> resonanceChain) {

    // How many skills of each type every character has; the tune break only the newest ones (at most one)
    private static final Map<SkillType, Integer> SKILLS_PER_TYPE = Map.of(SkillType.NORMAL_ATTACK, 1,
            SkillType.RESONANCE_SKILL, 1, SkillType.FORTE_CIRCUIT, 1, SkillType.RESONANCE_LIBERATION, 1,
            SkillType.INTRO_SKILL, 1, SkillType.OUTRO_SKILL, 1, SkillType.INHERENT_SKILL, 2);

    private static final int CHAIN_LENGTH = 6;

    // The length of the name columns of character_skill and resonance_chain_node (V7)
    private static final int MAX_NAME_LENGTH = 120;

    public CharacterSkillsData {
        skills = readOnly(skills);
        resonanceChain = readOnly(resonanceChain);
        String owner = "The skills of character '" + characterId + "'";
        Map<SkillType, Integer> counts = new EnumMap<>(SkillType.class);
        for (SkillData skill : skills) {
            if (skill.type() == null || skill.type() == SkillType.STAT_BONUS) {
                throw new IllegalStateException(owner + " need a type for every skill, never STAT_BONUS:"
                        + " the stat bonuses come from the game rules");
            }
            requireText(skill.name(), MAX_NAME_LENGTH, owner, "a name for every skill");
            requireText(skill.description(), owner, "a description for every skill");
            counts.merge(skill.type(), 1, Integer::sum);
        }
        SKILLS_PER_TYPE.forEach((type, expected) -> {
            int found = counts.getOrDefault(type, 0);
            if (found != expected) {
                throw new IllegalStateException(owner + " need " + expected + " " + type + ", found " + found);
            }
        });
        if (counts.getOrDefault(SkillType.TUNE_BREAK, 0) > 1) {
            throw new IllegalStateException(owner + " can have only one TUNE_BREAK");
        }
        if (resonanceChain.size() != CHAIN_LENGTH) {
            throw new IllegalStateException(owner + " need " + CHAIN_LENGTH + " nodes of resonance chain, found "
                    + resonanceChain.size());
        }
        for (ChainNodeData node : resonanceChain) {
            requireText(node.name(), MAX_NAME_LENGTH, owner, "a name for every node of the chain");
            requireText(node.description(), owner, "a description for every node of the chain");
        }
    }

    public record SkillData(SkillType type, String name, String description) {}

    public record ChainNodeData(String name, String description) {}
}
