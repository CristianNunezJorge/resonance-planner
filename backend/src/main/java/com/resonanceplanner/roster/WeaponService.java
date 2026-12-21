package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.catalog.Weapon;
import com.resonanceplanner.catalog.WeaponRepository;
import com.resonanceplanner.common.error.ConflictException;
import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import com.resonanceplanner.common.error.UnauthorizedException;
import com.resonanceplanner.roster.dto.AddWeaponRequest;
import com.resonanceplanner.roster.dto.UpdateWeaponRequest;
import com.resonanceplanner.roster.dto.WeaponEntryResponse;
import com.resonanceplanner.user.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The weapons of the user of the token (D44, D145). Every write locks the user (D118), so two requests cannot give two
 * weapons to a character or go over the limit. Every method answers 401 if the user does not exist anymore (D102).
 */
@Service
@Transactional
public class WeaponService {

    /** How many weapons a user can have: a limit of ours to the rows of one account. */
    public static final int MAX_WEAPONS = 200;

    private static final String WEAPON_NOT_FOUND = "Arma non trovata.";

    private final OwnedWeaponRepository ownedWeaponRepository;
    private final OwnedCharacterRepository ownedCharacterRepository;
    private final WeaponRepository weaponRepository;
    private final GameCharacterRepository gameCharacterRepository;
    private final UserRepository userRepository;
    private final RosterRules rules;

    public WeaponService(OwnedWeaponRepository ownedWeaponRepository,
            OwnedCharacterRepository ownedCharacterRepository, WeaponRepository weaponRepository,
            GameCharacterRepository gameCharacterRepository, UserRepository userRepository, RosterRules rules) {
        this.ownedWeaponRepository = ownedWeaponRepository;
        this.ownedCharacterRepository = ownedCharacterRepository;
        this.weaponRepository = weaponRepository;
        this.gameCharacterRepository = gameCharacterRepository;
        this.userRepository = userRepository;
        this.rules = rules;
    }

    @Transactional(readOnly = true)
    public List<WeaponEntryResponse> list(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException();
        }
        Map<Long, String> characters = ownedCharacterRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .collect(Collectors.toMap(OwnedCharacter::getId, OwnedCharacter::getCharacterId));
        return ownedWeaponRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .map(owned -> WeaponEntryResponse.from(owned, owned.getOwnedCharacterId() == null
                        ? null
                        : characters.get(owned.getOwnedCharacterId())))
                .toList();
    }

    public WeaponEntryResponse add(Long userId, AddWeaponRequest request) {
        lockUser(userId);
        Weapon weapon = weaponRepository.findById(request.weaponId())
                .orElseThrow(() -> new FieldValidationException("weaponId", "Questa arma non esiste."));
        Long ownedCharacterId = requireValid(userId, null, weapon, request.characterId(), request.progress());
        if (ownedWeaponRepository.countByUserId(userId) >= MAX_WEAPONS) {
            throw new ConflictException("Hai già " + MAX_WEAPONS
                    + " armi: togline qualcuna prima di aggiungerne altre.");
        }
        OwnedWeapon owned = ownedWeaponRepository.save(new OwnedWeapon(userId, weapon.getId(), ownedCharacterId,
                request.refinement(), request.progress()));
        return WeaponEntryResponse.from(owned, request.characterId());
    }

    public WeaponEntryResponse update(Long userId, Long id, UpdateWeaponRequest request) {
        lockUser(userId);
        OwnedWeapon owned = ownedWeaponRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new NotFoundException(WEAPON_NOT_FOUND));
        Weapon weapon = weaponRepository.findById(owned.getWeaponId())
                .orElseThrow(() -> new IllegalStateException("The catalog has no weapon " + owned.getWeaponId()));
        Long ownedCharacterId = requireValid(userId, id, weapon, request.characterId(), request.progress());
        owned.change(ownedCharacterId, request.refinement(), request.progress());
        return WeaponEntryResponse.from(owned, request.characterId());
    }

    public void delete(Long userId, Long id) {
        lockUser(userId);
        if (ownedWeaponRepository.deleteOne(userId, id) == 0) {
            throw new NotFoundException(WEAPON_NOT_FOUND);
        }
    }

    /**
     * Checks levels and character, naming every wrong field in one answer, and returns the row of the roster that will
     * use the weapon (null = none). {@code id} is the weapon that is changing, null for a new one.
     */
    private Long requireValid(Long userId, Long id, Weapon weapon, String characterId, Progress progress) {
        Map<String, String> problems = new LinkedHashMap<>();
        OwnedCharacter character = characterId == null
                ? null
                : ownedCharacterRepository.findByUserIdAndCharacterId(userId, characterId).orElse(null);
        if (characterId != null && character == null) {
            problems.put("characterId", RosterService.NOT_IN_ROSTER);
        } else if (character != null && !canUse(character, weapon)) {
            problems.put("characterId", "Questo personaggio usa un altro tipo di arma.");
        }
        problems.putAll(rules.weaponProblems(progress, weapon.getRarity()));
        if (!problems.isEmpty()) {
            throw new FieldValidationException(problems);
        }
        if (character == null) {
            return null;
        }
        ownedWeaponRepository.findByUserIdAndOwnedCharacterId(userId, character.getId())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ConflictException(
                            "Questo personaggio ha già un'arma: toglila prima di dargliene un'altra.", "characterId");
                });
        return character.getId();
    }

    private boolean canUse(OwnedCharacter character, Weapon weapon) {
        return gameCharacterRepository.findById(character.getCharacterId())
                .map(GameCharacter::getWeaponType)
                .filter(type -> type == weapon.getWeaponType())
                .isPresent();
    }

    private void lockUser(Long userId) {
        userRepository.lockById(userId).orElseThrow(UnauthorizedException::new);
    }
}
