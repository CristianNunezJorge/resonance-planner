package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.requireOptionalImagePath;

import com.resonanceplanner.catalog.BaseStats;
import com.resonanceplanner.catalog.Element;
import com.resonanceplanner.catalog.FarmingSourceType;
import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.catalog.WeaponType;
import com.resonanceplanner.event.ActivityFrequency;
import com.resonanceplanner.event.EffectType;
import com.resonanceplanner.event.EventType;
import com.resonanceplanner.seed.UpgradeCostData.UpgradeMaterialsData;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/**
 * Content of the JSON files in data/, with the same names and shape (docs/03-dati-demo.md, D26).
 * Lists missing from a file become empty and read-only.
 */
public record SeedData(
        List<MaterialData> materials,
        List<FarmingSourceData> farmingSources,
        List<FarmingRewardData> farmingRewards,
        List<LevelExpData> levels,
        List<UpgradeCostData> upgradeCosts,
        List<CharacterData> characters,
        List<EventData> events,
        List<CharacterSkillsData> characterSkills,
        List<WeaponData> weapons,
        List<SonataData> sonatas,
        List<EchoData> echoes) {

    public SeedData {
        materials = readOnly(materials);
        farmingSources = readOnly(farmingSources);
        farmingRewards = readOnly(farmingRewards);
        levels = readOnly(levels);
        upgradeCosts = readOnly(upgradeCosts);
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
            requireOptionalImagePath(icon, "Material '" + id + "'", "icon");
        }
    }

    private static final int MAX_TIER = 4;

    public record CharacterData(String id, String name, Element element, WeaponType weaponType, Integer rarity,
            String role, String levelGroup, String icon, BaseStats baseStats, UpgradeMaterialsData materials) {

        public CharacterData {
            if (materials == null) {
                throw new IllegalStateException("Character '" + id + "' needs the materials of its upgrades");
            }
            if (baseStats == null || !isPositive(baseStats.hp()) || !isPositive(baseStats.atk())
                    || baseStats.def() == null || baseStats.def() < 0) {
                throw new IllegalStateException("Character '" + id + "' needs hp and atk over 0 and def from 0 up");
            }
        }

        private static boolean isPositive(Integer value) {
            return value != null && value > 0;
        }
    }

    // "id" is the code that identifies the event in the database: a returning event has a new one (D152)
    public record EventData(String id, String name, EventType type, String description, ScheduleData schedule,
            List<String> rewards, List<ActivityData> activities, EffectData effect) {

        public EventData {
            rewards = readOnly(rewards);
            activities = readOnly(activities);
        }
    }

    // Last day included; activeWeekdays null = active every day (D96)
    public record ScheduleData(LocalDate startDate, LocalDate endDate, List<DayOfWeek> activeWeekdays) {}

    public record ActivityData(String title, int minutes, ActivityFrequency frequency, Integer unlockDay) {}

    public record EffectData(EffectType type, Set<FarmingSourceType> sourceTypes, BigDecimal multiplier,
            Integer dailyLimit) {

        public EffectData {
            if (sourceTypes == null || sourceTypes.isEmpty()) {
                throw new IllegalStateException("The effect of an event needs at least one type of source");
            }
        }
    }

    private static <T> List<T> readOnly(List<T> list) {
        return DataChecks.readOnly(list);
    }
}
