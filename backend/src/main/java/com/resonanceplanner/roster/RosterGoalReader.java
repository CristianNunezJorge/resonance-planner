package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.roster.OwnedWeaponRepository.OwnedWeaponGoal;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import com.resonanceplanner.roster.RosterGoal.WeaponGoal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Reads the goals of a user (D145) in five queries, whatever the size of the roster. */
@Component
public class RosterGoalReader {

    private final OwnedCharacterRepository ownedCharacterRepository;
    private final OwnedSkillRepository ownedSkillRepository;
    private final OwnedEchoRepository ownedEchoRepository;
    private final OwnedWeaponRepository ownedWeaponRepository;
    private final GameCharacterRepository gameCharacterRepository;

    public RosterGoalReader(OwnedCharacterRepository ownedCharacterRepository,
            OwnedSkillRepository ownedSkillRepository, OwnedEchoRepository ownedEchoRepository,
            OwnedWeaponRepository ownedWeaponRepository, GameCharacterRepository gameCharacterRepository) {
        this.ownedCharacterRepository = ownedCharacterRepository;
        this.ownedSkillRepository = ownedSkillRepository;
        this.ownedEchoRepository = ownedEchoRepository;
        this.ownedWeaponRepository = ownedWeaponRepository;
        this.gameCharacterRepository = gameCharacterRepository;
    }

    /** The characters in the order of the roster, then the weapons without a character, from the oldest. */
    public List<RosterGoal> goalsOf(Long userId) {
        Map<Long, List<SkillGoal>> skills = new HashMap<>();
        ownedSkillRepository.findGoals(userId).forEach(row ->
                skills.computeIfAbsent(row.ownedCharacterId(), id -> new ArrayList<>()).add(row.goal()));
        Map<Long, List<EchoGoal>> echoes = new HashMap<>();
        ownedEchoRepository.findAllOf(userId).forEach(echo ->
                echoes.computeIfAbsent(echo.getOwnedCharacterId(), id -> new ArrayList<>()).add(echo.toGoal()));
        Map<Long, List<WeaponGoal>> weapons = new HashMap<>();
        List<RosterGoal> freeWeapons = new ArrayList<>();
        for (OwnedWeaponGoal row : ownedWeaponRepository.findGoals(userId)) {
            if (row.ownedCharacterId() == null) {
                freeWeapons.add(RosterGoal.ofFreeWeapon(row.goal()));
            } else {
                weapons.computeIfAbsent(row.ownedCharacterId(), id -> new ArrayList<>()).add(row.goal());
            }
        }
        Map<String, String> levelGroups = gameCharacterRepository.findAllByLevelGroupIsNotNull().stream()
                .collect(Collectors.toMap(GameCharacter::getId, GameCharacter::getLevelGroup));
        List<RosterGoal> goals = new ArrayList<>();
        for (OwnedCharacter owned : ownedCharacterRepository.findAllByUserIdOrderByIdAsc(userId)) {
            goals.add(new RosterGoal(owned.getCharacterId(), levelGroups.get(owned.getCharacterId()),
                    owned.getProgress(),
                    skills.getOrDefault(owned.getId(), List.of()), echoes.getOrDefault(owned.getId(), List.of()),
                    weapons.getOrDefault(owned.getId(), List.of())));
        }
        goals.addAll(freeWeapons);
        return goals;
    }
}
