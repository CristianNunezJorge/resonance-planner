package com.resonanceplanner.agent.tools;

import com.resonanceplanner.agent.tools.ToolResults.PlayerStatus;
import com.resonanceplanner.agent.tools.ToolResults.RosterCharacter;
import com.resonanceplanner.agent.tools.ToolResults.Waveplates;
import com.resonanceplanner.agent.tools.ToolResults.WeaponStatus;
import com.resonanceplanner.catalog.CatalogService;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.SkillType;
import com.resonanceplanner.catalog.dto.WeaponSummaryResponse;
import com.resonanceplanner.common.error.NotFoundException;
import com.resonanceplanner.planner.PlannerService;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterStatusService;
import com.resonanceplanner.roster.RosterStatusService.CharacterStatus;
import com.resonanceplanner.roster.WeaponService;
import com.resonanceplanner.roster.dto.WeaponEntryResponse;
import com.resonanceplanner.user.UserService;
import com.resonanceplanner.user.dto.UserResponse;
import com.resonanceplanner.waveplate.WaveplateService;
import com.resonanceplanner.waveplate.dto.WaveplateResponse;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * What {@code get_player_status} answers (D55, D149): roster with chain, skills, weapon and echoes, weapons without a
 * character, Waveplate, Union Level and play time. A big roster is a lot of text for the model, so skills and echoes
 * are short lines and what the user does not follow is left out.
 */
@Component
class PlayerStatusReader {

    private static final String NO_WAVEPLATES = "L'utente non ha ancora salvato le Waveplate: il piano conta "
            + "le Waveplate di un giorno intero anche per oggi.";
    private static final String NO_PLAY_TIME = "L'utente non ha scelto il tempo di gioco: il piano usa "
            + PlannerService.DEFAULT_MINUTES + " minuti al giorno.";
    private static final String NO_UNION_LEVEL = "L'utente non ha scritto il livello Union: le ricompense sono "
            + "calcolate per la fase SOL3 numero %d.";
    private static final String MORE_WEAPONS = "Altre armi senza personaggio, non elencate: %d.";
    // A user can have up to 200 weapons: the list must stay far from the limit of a result
    private static final int MAX_FREE_WEAPONS = 30;

    // The skills with levels from 1 to 10, with the names of the game; the others are only unlocked
    private static final Map<SkillType, String> LEVELLED_SKILLS = Map.of(
            SkillType.NORMAL_ATTACK, "Normal Attack",
            SkillType.RESONANCE_SKILL, "Resonance Skill",
            SkillType.FORTE_CIRCUIT, "Forte Circuit",
            SkillType.RESONANCE_LIBERATION, "Resonance Liberation",
            SkillType.INTRO_SKILL, "Intro Skill");

    private final RosterStatusService rosterStatusService;
    private final WeaponService weaponService;
    private final CatalogService catalogService;
    private final WaveplateService waveplateService;
    private final UserService userService;
    private final GameRules gameRules;
    private final ZoneId zone;

    PlayerStatusReader(RosterStatusService rosterStatusService, WeaponService weaponService,
            CatalogService catalogService, WaveplateService waveplateService, UserService userService, GameRules gameRules,
            ZoneId appZone) {
        this.rosterStatusService = rosterStatusService;
        this.weaponService = weaponService;
        this.catalogService = catalogService;
        this.waveplateService = waveplateService;
        this.userService = userService;
        this.gameRules = gameRules;
        this.zone = appZone;
    }

    PlayerStatus read(Long userId) {
        Map<String, String> names = catalogService.characterNames();
        Map<String, String> weaponNames = catalogService.listWeapons().stream()
                .collect(Collectors.toMap(WeaponSummaryResponse::id, WeaponSummaryResponse::name));
        List<WeaponEntryResponse> weapons = weaponService.list(userId);
        // One weapon each (D145)
        Map<String, WeaponStatus> weaponOf = weapons.stream()
                .filter(weapon -> weapon.characterId() != null)
                .collect(Collectors.toMap(WeaponEntryResponse::characterId, weapon -> statusOf(weapon, weaponNames)));
        List<WeaponStatus> freeWeapons = weapons.stream()
                .filter(weapon -> weapon.characterId() == null)
                .map(weapon -> statusOf(weapon, weaponNames))
                .toList();
        List<RosterCharacter> roster = rosterStatusService.charactersOf(userId).stream()
                .map(status -> characterOf(status, names, weaponOf.get(status.characterId())))
                .toList();

        UserResponse profile = userService.getProfile(userId);
        Waveplates waveplates = waveplatesOf(userId);
        List<String> notes = new ArrayList<>();
        if (waveplates == null) {
            notes.add(NO_WAVEPLATES);
        }
        notes.addAll(assumptionsOf(profile));
        if (freeWeapons.size() > MAX_FREE_WEAPONS) {
            notes.add(MORE_WEAPONS.formatted(freeWeapons.size() - MAX_FREE_WEAPONS));
        }
        return new PlayerStatus(profile.unionLevel(), roster, freeWeapons.stream().limit(MAX_FREE_WEAPONS).toList(),
                waveplates, profile.playTimeMinutes(), notes);
    }

    /** What the calculations assume in place of the values that the user has not written in the profile. */
    List<String> assumptions(Long userId) {
        return assumptionsOf(userService.getProfile(userId));
    }

    private List<String> assumptionsOf(UserResponse profile) {
        List<String> notes = new ArrayList<>();
        if (profile.playTimeMinutes() == null) {
            notes.add(NO_PLAY_TIME);
        }
        if (profile.unionLevel() == null) {
            notes.add(NO_UNION_LEVEL.formatted(gameRules.sol3PhaseOf(null)));
        }
        return notes;
    }

    private static RosterCharacter characterOf(CharacterStatus status, Map<String, String> names, WeaponStatus weapon) {
        List<String> skills = status.skills().stream()
                .filter(skill -> LEVELLED_SKILLS.containsKey(skill.type()))
                .map(skill -> LEVELLED_SKILLS.get(skill.type()) + " "
                        + levels(skill.currentLevel(), skill.targetLevel()))
                .toList();
        // A stat bonus has two steps, so the steps are counted and not the nodes
        int unlocks = status.skills().stream()
                .filter(skill -> !LEVELLED_SKILLS.containsKey(skill.type()))
                .mapToInt(skill -> Math.max(0, skill.targetLevel() - skill.currentLevel()))
                .sum();
        // The echoes with the same levels are one line: "5 eco da 5 stelle 0 -> 25"
        List<String> echoes = status.echoes().stream()
                .collect(Collectors.groupingBy(PlayerStatusReader::echoText, LinkedHashMap::new, Collectors.counting()))
                .entrySet().stream()
                .map(group -> group.getValue() + " eco da " + group.getKey())
                .toList();
        return new RosterCharacter(status.characterId(), names.getOrDefault(status.characterId(), status.characterId()),
                status.progress().currentLevel(), status.progress().currentRank(), status.progress().targetLevel(),
                status.progress().targetRank(), status.chainNodes(), weapon, skills, unlocks, echoes,
                notEntered(status, weapon));
    }

    // Without this the model could take a character with nothing written for a finished one
    private static List<String> notEntered(CharacterStatus status, WeaponStatus weapon) {
        List<String> missing = new ArrayList<>();
        if (status.skills().isEmpty()) {
            missing.add("abilità");
        }
        if (weapon == null) {
            missing.add("arma");
        }
        if (status.echoes().isEmpty()) {
            missing.add("eco");
        }
        return missing;
    }

    private static WeaponStatus statusOf(WeaponEntryResponse weapon, Map<String, String> names) {
        return new WeaponStatus(names.getOrDefault(weapon.weaponId(), weapon.weaponId()), weapon.refinement(),
                weapon.currentLevel(), weapon.currentRank(), weapon.targetLevel(), weapon.targetRank());
    }

    private static String echoText(EchoGoal echo) {
        return echo.rarity() + " stelle " + levels(echo.currentLevel(), echo.targetLevel());
    }

    private static String levels(int current, int target) {
        return current + " -> " + target;
    }

    // A user who has not saved the Waveplate yet still gets a plan: the planner counts a full day of them (D123)
    private Waveplates waveplatesOf(Long userId) {
        WaveplateResponse waveplate;
        try {
            waveplate = waveplateService.get(userId);
        } catch (NotFoundException e) {
            return null;
        }
        return new Waveplates(waveplate.value(), waveplate.max(), inItalianTime(waveplate.fullAt()),
                waveplate.crystals(), waveplate.crystalsMax(), inItalianTime(waveplate.crystalsFullAt()));
    }

    private String inItalianTime(Instant instant) {
        return instant == null ? null : DateTimeFormatter.ISO_OFFSET_DATE_TIME.format(instant.atZone(zone));
    }
}
