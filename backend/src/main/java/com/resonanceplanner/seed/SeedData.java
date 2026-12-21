package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.FarmingSourceType;
import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.catalog.WeaponType;
import com.resonanceplanner.event.ActivityFrequency;
import com.resonanceplanner.event.EffectType;
import com.resonanceplanner.event.EventType;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Content of the JSON files in data/, with the same names and shape (docs/03-dati-demo.md, D26).
 * Lists missing from a file become empty and read-only.
 */
public record SeedData(
        List<MaterialData> materials,
        List<FarmingSourceData> farmingSources,
        List<LevelExpData> levels,
        List<CharacterData> characters,
        List<EventData> events) {

    public SeedData {
        materials = readOnly(materials);
        farmingSources = readOnly(farmingSources);
        levels = readOnly(levels);
        characters = readOnly(characters);
        events = readOnly(events);
    }

    public record MaterialData(String id, String name, MaterialCategory category, Integer exp, String icon) {}

    public record FarmingSourceData(String id, String name, FarmingSourceType type, Integer waveplateCost,
            Integer minutesPerRun, List<DropData> drops) {

        public FarmingSourceData {
            drops = readOnly(drops);
        }
    }

    public record DropData(String materialId, BigDecimal avgQuantity, boolean estimated) {}

    public record LevelExpData(Integer level, Integer expToNext) {}

    public record CharacterData(String id, String name, Element element, WeaponType weaponType, Integer rarity,
            String role, String icon, String banner, BannerFocusData bannerFocus, List<AscensionData> ascensions) {

        public CharacterData {
            ascensions = readOnly(ascensions);
            // The illustration and its point in view come together (D142): one without the other is a mistake in the file
            if ((banner == null) != (bannerFocus == null)) {
                throw new IllegalStateException("Character '" + id + "' needs both banner and bannerFocus, or neither");
            }
            // The same rule as characterImageUrl in the frontend: a path it refuses would leave the card without art
            if (banner != null && (banner.length() > MAX_PATH_LENGTH || !IMAGE_PATH.matcher(banner).matches())) {
                throw new IllegalStateException("Character '" + id + "' has banner '" + banner
                        + "': use a .webp file of public/, lowercase letters, digits and hyphens, at most "
                        + MAX_PATH_LENGTH + " characters");
            }
        }
    }

    // A path of an image in the frontend's public/ folder, such as "characters/banners/jinhsi.webp" (D142)
    private static final Pattern IMAGE_PATH = Pattern.compile("(?:[a-z0-9-]+/)+[a-z0-9-]+\\.webp");

    // The length of the column game_character.banner (V5)
    private static final int MAX_PATH_LENGTH = 200;

    // The point of the illustration that stays in view, in percent of its width (x) and height (y)
    public record BannerFocusData(Integer x, Integer y) {

        public BannerFocusData {
            if (!isPercent(x) || !isPercent(y)) {
                throw new IllegalStateException("bannerFocus needs x and y from 0 to 100, found x=" + x + ", y=" + y);
            }
        }

        private static boolean isPercent(Integer value) {
            return value != null && value >= 0 && value <= 100;
        }
    }

    // atLevel documents the file; the levels used by the calculations are GameRules.ascensionLevels
    public record AscensionData(Integer toRank, Integer atLevel, List<CostData> cost) {

        public AscensionData {
            cost = readOnly(cost);
        }
    }

    public record CostData(String materialId, Integer quantity) {}

    // "id" is the code that identifies a demo event in the database
    public record EventData(String id, String name, EventType type, String description, ScheduleData schedule,
            List<String> rewards, List<ActivityData> activities, EffectData effect) {

        public EventData {
            rewards = readOnly(rewards);
            activities = readOnly(activities);
        }
    }

    // activeWeekdays null = active every day (D96)
    public record ScheduleData(int startOffsetDays, int durationDays, int repeatEveryDays,
            List<DayOfWeek> activeWeekdays) {}

    public record ActivityData(String title, int minutes, ActivityFrequency frequency, Integer unlockDay) {}

    public record EffectData(EffectType type, FarmingSourceType sourceType, BigDecimal multiplier, Integer dailyLimit) {}

    private static <T> List<T> readOnly(List<T> list) {
        return list == null ? List.of() : List.copyOf(list);
    }
}
