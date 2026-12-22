package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.common.error.ConflictException;
import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import com.resonanceplanner.common.error.UnauthorizedException;
import com.resonanceplanner.common.error.UniqueViolation;
import com.resonanceplanner.roster.dto.AddCharacterRequest;
import com.resonanceplanner.roster.dto.RosterEntryResponse;
import com.resonanceplanner.roster.dto.UpdateCharacterRequest;
import com.resonanceplanner.user.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The roster of the user of the token (D44). The token stays valid until it expires (D45), so every method answers
 * 401 if its user does not exist anymore (D102): otherwise the foreign key would answer with a database error.
 */
@Service
@Transactional(readOnly = true)
public class RosterService {

    private static final String ALREADY_IN_ROSTER = "Questo personaggio è già nel tuo roster.";
    static final String NOT_IN_ROSTER = "Questo personaggio non è nel tuo roster.";

    private final OwnedCharacterRepository ownedCharacterRepository;
    private final GameCharacterRepository gameCharacterRepository;
    private final UserRepository userRepository;
    private final RosterRules rules;
    private final BuildService buildService;

    public RosterService(OwnedCharacterRepository ownedCharacterRepository,
            GameCharacterRepository gameCharacterRepository, UserRepository userRepository, RosterRules rules,
            BuildService buildService) {
        this.ownedCharacterRepository = ownedCharacterRepository;
        this.gameCharacterRepository = gameCharacterRepository;
        this.userRepository = userRepository;
        this.rules = rules;
        this.buildService = buildService;
    }

    public List<RosterEntryResponse> list(Long userId) {
        requireUser(userId);
        return ownedCharacterRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .map(RosterEntryResponse::from)
                .toList();
    }

    /**
     * Adds a character; if anything is wrong nothing is saved and every wrong field is named in the answer. Its levels
     * become those of the characters that share them (D147).
     */
    @Transactional
    public RosterEntryResponse add(Long userId, AddCharacterRequest request) {
        Integer unionLevel = requireUnionLevel(userId);
        Map<String, String> problems = new LinkedHashMap<>();
        if (!gameCharacterRepository.existsById(request.characterId())) {
            problems.put("characterId", "Questo personaggio non esiste.");
        }
        problems.putAll(rules.problems(request.progress(), unionLevel));
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
        if (ownedCharacterRepository.existsByUserIdAndCharacterId(userId, request.characterId())) {
            throw new ConflictException(ALREADY_IN_ROSTER, "characterId");
        }

        changeSharedLevels(userId, request.characterId(), request.progress());
        OwnedCharacter owned = new OwnedCharacter(userId, request.characterId(), request.progress());
        try {
            // Writes now, to answer here if the same character was added a moment after the check
            ownedCharacterRepository.saveAndFlush(owned);
        } catch (DataIntegrityViolationException e) {
            if (!UniqueViolation.isIn(e)) {
                throw e;
            }
            throw new ConflictException(ALREADY_IN_ROSTER, "characterId");
        }
        return RosterEntryResponse.from(owned);
    }

    /**
     * Changes the levels, also of the characters that share them (D147); ranks that the saved skills do not allow are
     * refused, naming the skill (D145).
     */
    @Transactional
    public RosterEntryResponse update(Long userId, String characterId, UpdateCharacterRequest request) {
        Integer unionLevel = requireUnionLevel(userId);
        OwnedCharacter owned = requireOwned(userId, characterId);
        rules.requireValid(request.progress(), unionLevel);
        buildService.requireRanksFor(userId, owned, request.progress());
        changeSharedLevels(userId, characterId, request.progress());
        owned.changeProgress(request.progress());
        return RosterEntryResponse.from(owned);
    }

    /** Skills and echoes go away with the character, its weapon stays. The user is locked, like for every weapon. */
    @Transactional
    public void delete(Long userId, String characterId) {
        userRepository.lockById(userId).orElseThrow(UnauthorizedException::new);
        // One statement: two requests that delete the same character at the same moment get one 204 and one 404
        if (ownedCharacterRepository.deleteOne(userId, characterId) == 0) {
            throw new NotFoundException(NOT_IN_ROSTER);
        }
    }

    // The Rovers are one character of the game with one level (D147): their skills must allow the new ranks too
    private void changeSharedLevels(Long userId, String characterId, Progress progress) {
        List<OwnedCharacter> sharing = ownedCharacterRepository.findSharingLevels(userId, characterId);
        sharing.forEach(other -> requireSharedRanks(userId, other, progress));
        sharing.forEach(other -> other.changeProgress(progress));
    }

    // The message names the character: its skills are not on the form that the user is filling
    private void requireSharedRanks(Long userId, OwnedCharacter other, Progress progress) {
        Map<String, String> problems = buildService.rankProblemsOf(userId, other, progress);
        if (problems.isEmpty()) {
            return;
        }
        String name = gameCharacterRepository.findById(other.getCharacterId())
                .map(GameCharacter::getName)
                .orElse(other.getCharacterId());
        Map<String, String> named = new LinkedHashMap<>();
        problems.forEach((field, message) -> named.put(field, name + " condivide questo livello. " + message));
        throw new FieldValidationException(named);
    }

    private OwnedCharacter requireOwned(Long userId, String characterId) {
        return ownedCharacterRepository.findByUserIdAndCharacterId(userId, characterId)
                .orElseThrow(() -> new NotFoundException(NOT_IN_ROSTER));
    }

    /**
     * The Union Level of the user, null if never written (D145); 401 if the user does not exist anymore (D102). The row
     * of the user stays locked until the end of the transaction (D118): a change of the Union Level in the profile
     * waits for this write, and the other way round, so neither checks values the other is changing.
     */
    private Integer requireUnionLevel(Long userId) {
        userRepository.lockById(userId).orElseThrow(UnauthorizedException::new);
        return userRepository.findById(userId).orElseThrow(UnauthorizedException::new).getUnionLevel();
    }

    private void requireUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException();
        }
    }
}
