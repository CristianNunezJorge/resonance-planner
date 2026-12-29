package com.resonanceplanner.roster;

import com.resonanceplanner.common.error.UnauthorizedException;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import com.resonanceplanner.user.UserRepository;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The whole roster of the user of the token (D44) with chain, skills and echoes in one reading, for the agent (D149).
 * It answers 401 if the user of the token does not exist anymore (D102).
 */
@Service
@Transactional(readOnly = true)
public class RosterStatusService {

    private final OwnedCharacterRepository ownedCharacterRepository;
    private final RosterGoalReader goalReader;
    private final UserRepository userRepository;

    public RosterStatusService(OwnedCharacterRepository ownedCharacterRepository, RosterGoalReader goalReader,
            UserRepository userRepository) {
        this.ownedCharacterRepository = ownedCharacterRepository;
        this.goalReader = goalReader;
        this.userRepository = userRepository;
    }

    /** The characters in the order of the roster. */
    public List<CharacterStatus> charactersOf(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException();
        }
        Map<String, RosterGoal> goals = goalReader.goalsOf(userId).stream()
                .filter(goal -> goal.characterId() != null)
                .collect(Collectors.toMap(RosterGoal::characterId, Function.identity()));
        return ownedCharacterRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                // A character added between the two reads is not there yet
                .filter(owned -> goals.containsKey(owned.getCharacterId()))
                .map(owned -> {
                    RosterGoal goal = goals.get(owned.getCharacterId());
                    return new CharacterStatus(owned.getCharacterId(), owned.getProgress(), owned.getChainNodes(),
                            goal.skills(), goal.echoes());
                })
                .toList();
    }

    public record CharacterStatus(String characterId, Progress progress, int chainNodes, List<SkillGoal> skills,
            List<EchoGoal> echoes) {}
}
