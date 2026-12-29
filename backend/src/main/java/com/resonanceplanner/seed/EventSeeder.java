package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.Games;
import com.resonanceplanner.event.EventEffect;
import com.resonanceplanner.event.GameEvent;
import com.resonanceplanner.event.GameEventRepository;
import com.resonanceplanner.seed.SeedData.EffectData;
import com.resonanceplanner.seed.SeedData.EventData;
import com.resonanceplanner.seed.SeedData.ScheduleData;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Inserts the events of events.json only when their code is missing (D39, D152): the changes the admin makes to one
 * of them survive the frequent restarts of the free hosting.
 */
@Component
public class EventSeeder {

    private static final Logger log = LoggerFactory.getLogger(EventSeeder.class);

    private final SeedLock seedLock;
    private final GameEventRepository gameEventRepository;

    public EventSeeder(SeedLock seedLock, GameEventRepository gameEventRepository) {
        this.seedLock = seedLock;
        this.gameEventRepository = gameEventRepository;
    }

    @Transactional
    public void seed(List<EventData> items) {
        seedLock.acquire();
        List<GameEvent> missing = items.stream()
                .filter(item -> !gameEventRepository.existsByCode(item.id()))
                .map(EventSeeder::toEvent)
                .toList();
        gameEventRepository.saveAll(missing);
        log.info("Events: {} added, {} already present", missing.size(), items.size() - missing.size());
    }

    private static GameEvent toEvent(EventData item) {
        ScheduleData schedule = item.schedule();
        GameEvent event = GameEvent.fromFile(Games.WUTHERING_WAVES, item.id(), item.name(), item.type(),
                item.description(), schedule.startDate(), schedule.endDate());
        if (schedule.activeWeekdays() != null) {
            event.setActiveWeekdays(Set.copyOf(schedule.activeWeekdays()));
        }
        event.setRewards(item.rewards());
        item.activities().forEach(activity ->
                event.addActivity(activity.title(), activity.minutes(), activity.frequency(), activity.unlockDay()));
        if (item.effect() != null) {
            event.setEffect(toEffect(item.effect()), item.effect().sourceTypes());
        }
        return event;
    }

    private static EventEffect toEffect(EffectData effect) {
        return new EventEffect(effect.type(), effect.multiplier(), effect.dailyLimit());
    }
}
