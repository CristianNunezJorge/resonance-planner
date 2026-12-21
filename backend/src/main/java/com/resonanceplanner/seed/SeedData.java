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

/**
 * Content of the JSON files in data/, with the same names and shape (docs/03-dati-demo.md, D26).
 * Lists missing from a file become empty and read-only.
 */
public record SeedData(
        List<MaterialData> materials,
        List<FarmingSourceData> farmingSources,
        List<LevelExpData> levels,
        List<CharacterData> characters,
        List<EventData> events,
        List<CharacterSkillsData> characterSkills,
        List<WeaponData> weapons,
        List<SonataData> sonatas,
        List<EchoData> echoes) {

    public SeedData {
        materials = readOnly(materials);
        farmingSources = readOnly(farmingSources);
        levels = readOnly(levels);
        characters = readOnly(characters);
        events = readOnly(events);
        characterSkills = readOnly(characterSkills);
        weapons = readOnly(weapons);
        sonatas = readOnly(sonatas);
        echoes = readOnly(echoes);
    }

    // series and tier only for the materials synthesized 3 to 1, both or neither (D145)
    public record MaterialData(String id, String name, MaterialCategory category, Integer exp, String series,
            Integer tier, String icon) {

        public MaterialData {
            if ((series == null) != (tier == null) || (tier != null && (tier < 1 || tier > MAX_TIER))) {
                throw new IllegalStateException("Material '" + id + "' needs both series and a tier from 1 to "
                        + MAX_TIER + ", or neither");
            }
        }
    }

    private static final int MAX_TIER = 4;

    public record FarmingSourceData(String id, String name, FarmingSourceType type, Integer waveplateCost,
            Integer minutesPerRun, List<DropData> drops) {

        public FarmingSourceData {
            drops = readOnly(drops);
        }
    }

    // sol3Phase: the phase of the Union Level these quantities belong to, from 1 to 8 (D92, D145)
    public record DropData(String materialId, BigDecimal avgQuantity, boolean estimated, Integer sol3Phase) {

        public DropData {
            if (sol3Phase == null || sol3Phase < 1 || sol3Phase > MAX_SOL3_PHASE) {
                throw new IllegalStateException("The drop of '" + materialId + "' needs a sol3Phase from 1 to "
                        + MAX_SOL3_PHASE + ", found " + sol3Phase);
            }
        }
    }

    private static final int MAX_SOL3_PHASE = 8;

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
            DataChecks.requireOptionalImagePath(banner, "Character '" + id + "'", "banner");
        }
    }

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
        return DataChecks.readOnly(list);
    }
}
