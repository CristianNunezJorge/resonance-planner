package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.CharacterSkillRepository;
import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.common.error.NotFoundException;
import com.resonanceplanner.farming.dto.CharacterCostResponse;
import com.resonanceplanner.farming.dto.CharacterCostResponse.CostLine;
import com.resonanceplanner.roster.Progress;
import com.resonanceplanner.roster.RosterGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The whole cost of a character for the public catalog (D154): the same calculation of the roster (D112), with a goal
 * that goes from the first level to the last one, no inventory and no user.
 */
@Service
@Transactional(readOnly = true)
public class CharacterCostService {

    private static final int FIRST_LEVEL = 1;

    private final GameCharacterRepository characterRepository;
    private final CharacterSkillRepository skillRepository;
    private final FarmingCatalogLoader catalogLoader;
    private final GameRules gameRules;

    public CharacterCostService(GameCharacterRepository characterRepository, CharacterSkillRepository skillRepository,
            FarmingCatalogLoader catalogLoader, GameRules gameRules) {
        this.characterRepository = characterRepository;
        this.skillRepository = skillRepository;
        this.catalogLoader = catalogLoader;
        this.gameRules = gameRules;
    }

    public CharacterCostResponse costOf(String characterId) {
        if (!characterRepository.existsById(characterId)) {
            throw new NotFoundException("Personaggio non trovato.");
        }
        Progress allLevels = new Progress(FIRST_LEVEL, 0, gameRules.maxLevel(ExpTrack.CHARACTER, null),
                gameRules.stepsOf(UpgradeTrack.CHARACTER_ASCENSION, null));
        RosterGoal levels = goalOf(characterId, allLevels, List.of());
        RosterGoal skills = goalOf(characterId, null, skillGoalsOf(characterId));

        FarmingCatalog catalog = catalogLoader.load(null, List.of(levels));
        NeedCalculator needs = new NeedCalculator(catalog);
        FarmingCalculator calculator = new FarmingCalculator(catalog);
        Need levelsNeed = needs.needOf(levels);
        Need skillsNeed = needs.needOf(skills);
        return new CharacterCostResponse(linesOf(calculator, levelsNeed.plus(skillsNeed)),
                linesOf(calculator, levelsNeed), linesOf(calculator, skillsNeed));
    }

    private static RosterGoal goalOf(String characterId, Progress progress, List<SkillGoal> skills) {
        return new RosterGoal(characterId, null, progress, skills, List.of(), List.of());
    }

    // The nodes without levels, like the outro skill, cost nothing
    private List<SkillGoal> skillGoalsOf(String characterId) {
        return skillRepository.findByCharacterId(characterId).stream()
                .filter(skill -> gameRules.maxSkillLevel(skill.getType()) != null)
                .map(this::skillGoalOf)
                .toList();
    }

    // A main skill is already at level 1, the other nodes are still to unlock
    private SkillGoal skillGoalOf(CharacterSkill skill) {
        int start = UpgradeTrack.of(skill.getType()).firstStep() - 1;
        return new SkillGoal(skill.getId(), skill.getType(), skill.getPosition(), start,
                gameRules.maxSkillLevel(skill.getType()));
    }

    // The calculator writes the lines in the order of the roster page
    private static List<CostLine> linesOf(FarmingCalculator calculator, Need need) {
        return calculator.plan(need, Map.of(), null).materials().stream().map(CostLine::from).toList();
    }
}
