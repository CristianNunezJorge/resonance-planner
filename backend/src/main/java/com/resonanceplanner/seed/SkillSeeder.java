package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.CharacterSkillRepository;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.ResonanceChainNode;
import com.resonanceplanner.catalog.ResonanceChainNodeRepository;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.seed.CharacterSkillsData.ChainNodeData;
import com.resonanceplanner.seed.CharacterSkillsData.SkillData;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads the skills and the resonance chains of character-skills.json (D145), inside the transaction of CatalogSeeder.
 * The skills are updated by id, because the progress of the users will point to them (A07); the chain nodes are
 * replaced, because no other table uses them. Every character of characters.json needs its entry.
 */
@Component
public class SkillSeeder {

    private static final Logger log = LoggerFactory.getLogger(SkillSeeder.class);

    private final CharacterSkillRepository skillRepository;
    private final ResonanceChainNodeRepository chainNodeRepository;
    private final GameRules gameRules;

    public SkillSeeder(CharacterSkillRepository skillRepository, ResonanceChainNodeRepository chainNodeRepository,
            GameRules gameRules) {
        this.skillRepository = skillRepository;
        this.chainNodeRepository = chainNodeRepository;
        this.gameRules = gameRules;
    }

    /** Returns how many skills are in the catalog now, stat bonuses included. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int seed(List<CharacterSkillsData> items, Map<String, GameCharacter> characters) {
        requireOneEntryPerCharacter(items, characters.keySet());
        chainNodeRepository.deleteAllInBatch();
        Map<String, CharacterSkill> existing = skillRepository.findAll().stream()
                .collect(Collectors.toMap(CharacterSkill::getId, Function.identity()));
        List<CharacterSkill> skills = new ArrayList<>();
        List<ResonanceChainNode> chainNodes = new ArrayList<>();
        for (CharacterSkillsData item : items) {
            GameCharacter character = characters.get(item.characterId());
            // The position of a skill is its place among the skills of the same type
            Map<SkillType, Integer> positions = new EnumMap<>(SkillType.class);
            for (SkillData data : item.skills()) {
                int position = positions.merge(data.type(), 1, Integer::sum);
                skills.add(skill(existing, character, data.type(), position, data.name(), data.description()));
            }
            for (int position = 1; position <= gameRules.statBonusesPerCharacter(); position++) {
                skills.add(skill(existing, character, SkillType.STAT_BONUS, position, null, null));
            }
            List<ChainNodeData> chain = item.resonanceChain();
            for (int index = 0; index < chain.size(); index++) {
                chainNodes.add(new ResonanceChainNode(character, index + 1, chain.get(index).name(),
                        chain.get(index).description()));
            }
        }
        skillRepository.saveAll(skills);
        chainNodeRepository.saveAll(chainNodes);
        warnAboutSkillsNoLongerInTheFile(existing.keySet(), skills);
        return skills.size();
    }

    private static CharacterSkill skill(Map<String, CharacterSkill> existing, GameCharacter character, SkillType type,
            int position, String name, String description) {
        String id = CharacterSkill.idOf(character.getId(), type, position);
        CharacterSkill skill = existing.get(id);
        if (skill == null) {
            skill = new CharacterSkill(id, character, type, position);
        }
        skill.update(name, description);
        return skill;
    }

    private static void requireOneEntryPerCharacter(List<CharacterSkillsData> items, Set<String> characterIds) {
        Set<String> seen = new HashSet<>();
        for (CharacterSkillsData item : items) {
            if (!characterIds.contains(item.characterId()) || !seen.add(item.characterId())) {
                throw new IllegalStateException("character-skills.json has '" + item.characterId()
                        + "' twice or not in characters.json: one entry for every character");
            }
        }
        List<String> missing = characterIds.stream().filter(id -> !seen.contains(id)).sorted().toList();
        if (!missing.isEmpty()) {
            throw new IllegalStateException("character-skills.json has no skills for " + missing);
        }
    }

    // A skill that left the file stays in the database, because the progress of a user may point to it
    private static void warnAboutSkillsNoLongerInTheFile(Set<String> idsBefore, List<CharacterSkill> skills) {
        Set<String> inFile = skills.stream().map(CharacterSkill::getId).collect(Collectors.toSet());
        List<String> missing = idsBefore.stream().filter(id -> !inFile.contains(id)).sorted().toList();
        if (!missing.isEmpty()) {
            log.warn("Skills in the database but no longer in character-skills.json: {}", missing);
        }
    }
}
