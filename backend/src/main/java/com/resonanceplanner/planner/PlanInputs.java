package com.resonanceplanner.planner;

import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.event.EventService;
import com.resonanceplanner.event.dto.EventResponse;
import com.resonanceplanner.event.dto.EventResponse.Activity;
import com.resonanceplanner.event.dto.EventResponse.Effect;
import com.resonanceplanner.roster.Progress;
import com.resonanceplanner.roster.RosterGoal;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import com.resonanceplanner.roster.RosterGoal.WeaponGoal;
import com.resonanceplanner.roster.RosterGoalReader;
import com.resonanceplanner.user.User;
import com.resonanceplanner.user.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * The fingerprint of the data a plan is made from (D23, D125): the roster with its goals (skills, echoes and weapons
 * too), the events of the days of the plan, and the SOL3 phase of the user, which decides the drops (D145). A proposal
 * keeps it, and the calendar compares it with the one of today's data. The inventory and the tasks done are left out on
 * purpose: they change at every "Segna come fatta".
 */
@Component
public class PlanInputs {

    private static final String LINE = "\n";

    private final RosterGoalReader goalReader;
    private final EventService eventService;
    private final UserRepository userRepository;
    private final GameRules gameRules;

    public PlanInputs(RosterGoalReader goalReader, EventService eventService,
            UserRepository userRepository, GameRules gameRules) {
        this.goalReader = goalReader;
        this.eventService = eventService;
        this.userRepository = userRepository;
        this.gameRules = gameRules;
    }

    /** The fingerprint of today's data for the days of a plan, both included. */
    @Transactional(readOnly = true)
    public String fingerprint(Long userId, LocalDate firstDay, LocalDate lastDay) {
        List<RosterGoal> roster = goalReader.goalsOf(userId);
        // The default phase is left out: it is the one of a user without a Union Level and of the plans made before
        // D145, so writing a level of that phase does not look like a change
        Integer sol3Phase = userRepository.findById(userId)
                .map(User::getUnionLevel)
                .map(gameRules::sol3PhaseOf)
                .filter(phase -> phase != gameRules.defaultSol3Phase())
                .orElse(null);
        return fingerprintOf(roster, eventService.between(firstDay, lastDay), sol3Phase);
    }

    /**
     * SHA-256 of a text that writes every field: the same data always give the same 64 hexadecimal digits. Every
     * field is written with its length first, so no text of the data (an event name, a title) can look like two
     * fields or two lines.
     */
    static String fingerprintOf(List<RosterGoal> roster, List<EventResponse> events, Integer sol3Phase) {
        List<String> lines = new ArrayList<>();
        roster.stream().flatMap(goal -> linesOf(goal).stream()).sorted().forEach(lines::add);
        events.stream().map(PlanInputs::lineOf).sorted().forEach(lines::add);
        if (sol3Phase != null) {
            lines.add(join("sol3Phase", sol3Phase));
        }
        return sha256(String.join(LINE, lines));
    }

    // Skills, echoes and weapons have lines of their own, only if there are any: a roster without them gives the same
    // fingerprint as before D145
    private static List<String> linesOf(RosterGoal goal) {
        List<String> lines = new ArrayList<>();
        if (goal.progress() != null) {
            lines.add(lineOf("character", goal.characterId(), goal.progress()));
        }
        for (SkillGoal skill : goal.skills()) {
            lines.add(join("skill", skill.skillId(), skill.currentLevel(), skill.targetLevel()));
        }
        for (EchoGoal echo : goal.echoes()) {
            lines.add(join("echo", goal.characterId(), echo.slot(), echo.rarity(), echo.currentLevel(),
                    echo.targetLevel()));
        }
        for (WeaponGoal weapon : goal.weapons()) {
            lines.add(join("weapon", goal.characterId(), lineOf("progress", weapon.weaponId(), weapon.progress())));
        }
        return lines;
    }

    private static String lineOf(String kind, String id, Progress progress) {
        return join(kind, id, progress.currentLevel(), progress.currentRank(), progress.targetLevel(),
                progress.targetRank());
    }

    private static String lineOf(EventResponse event) {
        List<Object> fields = new ArrayList<>(List.of("event", event.id(), event.name(), event.startDate(),
                event.endDate(), event.activeDates()));
        for (Activity activity : event.activities()) {
            fields.add(join("activity", activity.title(), activity.minutes(), activity.frequency(),
                    activity.unlockDay()));
        }
        Effect effect = event.effect();
        if (effect != null) {
            // 2 and 2.00 are the same multiplier
            fields.add(join("effect", effect.type(), effect.sourceTypes(),
                    effect.multiplier().stripTrailingZeros().toPlainString(), effect.dailyLimit()));
        }
        return join(fields.toArray());
    }

    // "5:jinhsi" for a text of 5 characters, "-" for a missing value: "null" written as a text stays different
    private static String join(Object... fields) {
        StringBuilder text = new StringBuilder();
        for (Object field : fields) {
            if (field == null) {
                text.append('-');
            } else {
                String value = field.toString();
                text.append(value.length()).append(':').append(value);
            }
        }
        return text.toString();
    }

    private static String sha256(String text) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            // Every Java runtime has SHA-256
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
