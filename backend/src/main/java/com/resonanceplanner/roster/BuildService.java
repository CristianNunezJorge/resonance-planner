package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.CharacterSkill;
import com.resonanceplanner.catalog.CharacterSkillRepository;
import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoRepository;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import com.resonanceplanner.common.error.UnauthorizedException;
import com.resonanceplanner.roster.BuildRules.SkillLevels;
import com.resonanceplanner.roster.OwnedSkillRepository.OwnedSkillGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import com.resonanceplanner.roster.dto.BuildRequest;
import com.resonanceplanner.roster.dto.BuildResponse;
import com.resonanceplanner.roster.dto.OwnedEchoResponse;
import com.resonanceplanner.user.UserRepository;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Chain, skills and echoes of a character in the roster of the user of the token (D44, D145). They are read and saved
 * together: a save replaces everything, or nothing if any value is wrong. Every method answers 401 if the user of the
 * token does not exist anymore (D102).
 */
@Service
@Transactional(readOnly = true)
public class BuildService {

    private final OwnedCharacterRepository ownedCharacterRepository;
    private final OwnedSkillRepository ownedSkillRepository;
    private final OwnedEchoRepository ownedEchoRepository;
    private final CharacterSkillRepository characterSkillRepository;
    private final GameCharacterRepository gameCharacterRepository;
    private final EchoRepository echoRepository;
    private final UserRepository userRepository;
    private final BuildRules rules;
    private final GameRules gameRules;

    public BuildService(OwnedCharacterRepository ownedCharacterRepository, OwnedSkillRepository ownedSkillRepository,
            OwnedEchoRepository ownedEchoRepository, CharacterSkillRepository characterSkillRepository,
            GameCharacterRepository gameCharacterRepository, EchoRepository echoRepository,
            UserRepository userRepository, BuildRules rules, GameRules gameRules) {
        this.ownedCharacterRepository = ownedCharacterRepository;
        this.ownedSkillRepository = ownedSkillRepository;
        this.ownedEchoRepository = ownedEchoRepository;
        this.characterSkillRepository = characterSkillRepository;
        this.gameCharacterRepository = gameCharacterRepository;
        this.echoRepository = echoRepository;
        this.userRepository = userRepository;
        this.rules = rules;
        this.gameRules = gameRules;
    }

    public BuildResponse get(Long userId, String characterId) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException();
        }
        OwnedCharacter owned = requireOwned(userId, characterId);
        List<SkillLevels> skills = skillsOf(userId, owned).stream()
                .map(skill -> new SkillLevels(skill.skillId(), skill.currentLevel(), skill.targetLevel()))
                .toList();
        List<EchoEntry> echoes = ownedEchoRepository.findAllWithSubstats(userId).stream()
                .filter(echo -> echo.getOwnedCharacterId().equals(owned.getId()))
                .map(OwnedEcho::toEntry)
                .toList();
        return BuildResponse.of(characterId, owned.getChainNodes(), statsOf(owned), skills, echoes);
    }

    /** Replaces the build. The user is locked (D118): the ranks checked here cannot change until the end. */
    @Transactional
    public BuildResponse replace(Long userId, String characterId, BuildRequest request) {
        userRepository.lockById(userId).orElseThrow(UnauthorizedException::new);
        OwnedCharacter owned = requireOwned(userId, characterId);
        List<SkillLevels> skills = request.skillLevels();
        Map<String, String> problems = new LinkedHashMap<>(
                rules.skillProblems(skills, nodesOf(characterId), owned.getProgress()));
        problems.putAll(echoProblemsOf(request.echoEntries()));
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }

        Long ownedId = owned.getId();
        List<EchoEntry> echoes = request.echoEntries().stream()
                .sorted(Comparator.comparingInt(echo -> echo.goal().slot()))
                .toList();
        StatValues stats = statsOf(owned);
        owned.changeChainNodes(request.chainNodes());
        // The deletes write the change above first, then empty the persistence context
        ownedSkillRepository.deleteAllOf(ownedId);
        ownedEchoRepository.deleteAllOf(ownedId);
        ownedSkillRepository.saveAll(skills.stream()
                .map(skill -> new OwnedSkill(ownedId, skill.skillId(), skill.currentLevel(), skill.targetLevel()))
                .toList());
        ownedEchoRepository.saveAll(echoes.stream()
                .map(echo -> new OwnedEcho(ownedId, echo.goal(), echo.details()))
                .toList());
        return BuildResponse.of(characterId, request.chainNodes(), stats, skills, echoes);
    }

    /** The echoes that can be compared (D156): the ones of which the user wrote which echo they are. */
    public List<OwnedEchoResponse> listEchoes(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException();
        }
        Map<Long, String> characterIds = ownedCharacterRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .collect(Collectors.toMap(OwnedCharacter::getId, OwnedCharacter::getCharacterId));
        return ownedEchoRepository.findAllWithSubstats(userId).stream()
                .filter(echo -> echo.toDetails().echoId() != null)
                .map(echo -> OwnedEchoResponse.of(characterIds.get(echo.getOwnedCharacterId()), echo.toEntry()))
                .toList();
    }

    // What an echo is matters only if its level exists
    private Map<String, String> echoProblemsOf(List<EchoEntry> entries) {
        Map<String, String> problems = rules.echoProblems(entries.stream().map(EchoEntry::goal).toList());
        if (!problems.isEmpty()) {
            return problems;
        }
        Set<String> ids = entries.stream()
                .map(entry -> entry.details().echoId())
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        return rules.echoDetailProblems(entries, echoRepository.findAllByIdIn(ids).stream()
                .collect(Collectors.toMap(Echo::getId, Function.identity())));
    }

    /** Refuses new ranks of a character that its saved skills do not allow; to call with the user locked. */
    void requireRanksFor(Long userId, OwnedCharacter owned, Progress progress) {
        Map<String, String> problems = rankProblemsOf(userId, owned, progress);
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
    }

    /** The ranks that the saved skills of a character do not allow, by field; empty if they all fit. */
    Map<String, String> rankProblemsOf(Long userId, OwnedCharacter owned, Progress progress) {
        List<SkillGoal> skills = skillsOf(userId, owned);
        return skills.isEmpty()
                ? Map.of()
                : rules.rankProblems(skills, nodesOf(owned.getCharacterId()), progress);
    }

    private List<SkillGoal> skillsOf(Long userId, OwnedCharacter owned) {
        return ownedSkillRepository.findGoals(userId).stream()
                .filter(skill -> skill.ownedCharacterId().equals(owned.getId()))
                .map(OwnedSkillGoal::goal)
                .toList();
    }

    private Map<String, CharacterSkill> nodesOf(String characterId) {
        return characterSkillRepository.findByCharacterId(characterId).stream()
                .collect(Collectors.toMap(CharacterSkill::getId, Function.identity()));
    }

    // Null only for a character that is no longer in the files of the catalog
    private StatValues statsOf(OwnedCharacter owned) {
        Progress progress = owned.getProgress();
        return gameCharacterRepository.findById(owned.getCharacterId())
                .map(GameCharacter::getBaseStats)
                .map(base -> StatValues.of(progress.currentLevel(),
                        gameRules.statsAt(base, progress.currentLevel(), progress.currentRank())))
                .orElse(null);
    }

    private OwnedCharacter requireOwned(Long userId, String characterId) {
        return ownedCharacterRepository.findByUserIdAndCharacterId(userId, characterId)
                .orElseThrow(() -> new NotFoundException(RosterService.NOT_IN_ROSTER));
    }
}
