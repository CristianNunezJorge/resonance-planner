package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.ConditionalEffectsCheck;
import com.resonanceplanner.catalog.FarmingSource;
import com.resonanceplanner.catalog.FarmingSourceRepository;
import com.resonanceplanner.catalog.FixedBonuses;
import com.resonanceplanner.catalog.GameCharacter;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.catalog.Games;
import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialRepository;
import com.resonanceplanner.catalog.SkillDamage;
import com.resonanceplanner.seed.SeedData.CharacterData;
import com.resonanceplanner.seed.SeedData.MaterialData;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Brings the catalog in line with the JSON files at the startup (D39), only when something changed (D147).
 * Materials, sources and characters are updated by id, so the rows that user data points to never change identity.
 * Drops, EXP tables and upgrade costs are deleted and inserted again: no other table uses them.
 * Entries removed from the JSON files stay in the database, because user data may still refer to them:
 * a warning in the log lists them.
 */
@Component
public class CatalogSeeder {

    private static final Logger log = LoggerFactory.getLogger(CatalogSeeder.class);

    // The JSON files of data/ are the catalog of Wuthering Waves (D145)
    private static final String GAME = Games.WUTHERING_WAVES;

    private final SeedLock seedLock;
    private final CatalogFingerprint fingerprint;
    private final MaterialRepository materialRepository;
    private final FarmingSourceRepository farmingSourceRepository;
    private final GameCharacterRepository gameCharacterRepository;
    private final FarmingSourceSeeder farmingSourceSeeder;
    private final SkillSeeder skillSeeder;
    private final EquipmentSeeder equipmentSeeder;
    private final ProgressionSeeder progressionSeeder;
    private final FixedBonuses fixedBonuses;
    private final SkillDamage skillDamage;
    private final ConditionalEffectsCheck conditionalEffectsCheck;

    public CatalogSeeder(SeedLock seedLock, CatalogFingerprint fingerprint, MaterialRepository materialRepository,
            FarmingSourceRepository farmingSourceRepository, GameCharacterRepository gameCharacterRepository,
            FarmingSourceSeeder farmingSourceSeeder, SkillSeeder skillSeeder, EquipmentSeeder equipmentSeeder,
            ProgressionSeeder progressionSeeder, FixedBonuses fixedBonuses, SkillDamage skillDamage,
            ConditionalEffectsCheck conditionalEffectsCheck) {
        this.seedLock = seedLock;
        this.fingerprint = fingerprint;
        this.materialRepository = materialRepository;
        this.farmingSourceRepository = farmingSourceRepository;
        this.gameCharacterRepository = gameCharacterRepository;
        this.farmingSourceSeeder = farmingSourceSeeder;
        this.skillSeeder = skillSeeder;
        this.equipmentSeeder = equipmentSeeder;
        this.progressionSeeder = progressionSeeder;
        this.fixedBonuses = fixedBonuses;
        this.skillDamage = skillDamage;
        this.conditionalEffectsCheck = conditionalEffectsCheck;
    }

    /** True when the catalog in the database is the one of this version: a quick look, without reading the files. */
    @Transactional(readOnly = true)
    public boolean isUpToDate() {
        return fingerprint.isAlreadyLoaded();
    }

    /** All or nothing: if a file is wrong, the catalog stays as it was and the application stops. */
    @Transactional
    public void seed(SeedData data) {
        seedLock.acquire();
        if (fingerprint.isAlreadyLoaded()) {
            log.info("Catalog already loaded: nothing changed since the last time");
            return;
        }
        requireFixedBonusesOf(data);
        requireSkillDamageOf(data);
        requireConditionalEffectsOf(data);
        MaterialIndex materials = seedMaterials(data.materials());
        farmingSourceSeeder.seed(data.farmingSources(), data.farmingRewards(), materials);
        Map<String, GameCharacter> characters = seedCharacters(data.characters());
        int skills = skillSeeder.seed(data.characterSkills(), characters);
        equipmentSeeder.seed(data.weapons(), data.sonatas(), data.echoes());
        int levels = progressionSeeder.seedLevels(data.levels());
        progressionSeeder.seedCosts(data.upgradeCosts(), data.characters(), data.weapons(), materials);
        warnAboutEntriesNoLongerInTheFiles(data);
        fingerprint.save();
        log.info("Catalog loaded: {} materials, {} farming sources, {} levels, {} characters, {} skills, {} weapons,"
                + " {} sonatas, {} echoes", materials.size(), data.farmingSources().size(), levels,
                characters.size(), skills, data.weapons().size(), data.sonatas().size(), data.echoes().size());
    }

    // fixed-bonuses.json is not in the database: a wrong id would only make a bonus disappear from the stats (D156)
    private void requireFixedBonusesOf(SeedData data) {
        Set<String> wrong = fixedBonuses.idsOutOf(
                data.characters().stream().map(CharacterData::id).toList(),
                data.weapons().stream().map(WeaponData::id).toList(),
                data.sonatas().stream().map(SonataData::id).toList(),
                data.echoes().stream().map(EchoData::id).toList());
        if (!wrong.isEmpty()) {
            throw new IllegalStateException("fixed-bonuses.json does not fit the catalog: " + wrong);
        }
    }

    // The same for skill-damage.json: a wrong id would only leave a character without its damage
    private void requireSkillDamageOf(SeedData data) {
        Set<String> wrong = skillDamage.idsOutOf(data.characters().stream().map(CharacterData::id).toList());
        if (!wrong.isEmpty()) {
            throw new IllegalStateException("skill-damage.json does not fit the catalog: " + wrong);
        }
    }

    // The same for conditional-effects.json and echo-damage.json, which also name the moves of the characters
    private void requireConditionalEffectsOf(SeedData data) {
        Set<String> wrong = conditionalEffectsCheck.wrongNames(
                data.characters().stream().map(CharacterData::id).toList(),
                data.weapons().stream().map(WeaponData::id).toList(),
                data.sonatas().stream().map(SonataData::id).toList(),
                data.echoes().stream().map(EchoData::id).toList());
        if (!wrong.isEmpty()) {
            throw new IllegalStateException("The effects with a condition do not fit the catalog: " + wrong);
        }
    }

    // A renamed or removed entry stays in the database without drops or costs: the log says which ones
    private void warnAboutEntriesNoLongerInTheFiles(SeedData data) {
        warnIfMissing("Materials", materialRepository.findAll().stream().map(Material::getId),
                data.materials().stream().map(MaterialData::id));
        warnIfMissing("Farming sources", farmingSourceRepository.findAll().stream().map(FarmingSource::getId),
                data.farmingSources().stream().map(FarmingSourceData::id));
        warnIfMissing("Characters", gameCharacterRepository.findAll().stream().map(GameCharacter::getId),
                data.characters().stream().map(CharacterData::id));
    }

    private static void warnIfMissing(String kind, Stream<String> idsInDatabase, Stream<String> idsInFiles) {
        Set<String> inFiles = idsInFiles.collect(Collectors.toSet());
        List<String> missing = idsInDatabase.filter(id -> !inFiles.contains(id)).sorted().toList();
        if (!missing.isEmpty()) {
            log.warn("{} in the database but no longer in the JSON files: {}", kind, missing);
        }
    }

    private MaterialIndex seedMaterials(List<MaterialData> items) {
        // One query for all of them: findById below finds them already in memory
        materialRepository.findAll();
        List<Material> materials = new ArrayList<>();
        for (MaterialData item : items) {
            Material material = materialRepository.findById(item.id()).orElseGet(() -> new Material(item.id(), GAME));
            material.update(item.name(), item.category(), item.exp(), item.series(), item.tier(), item.icon());
            materials.add(materialRepository.save(material));
        }
        return new MaterialIndex(materials);
    }

    private Map<String, GameCharacter> seedCharacters(List<CharacterData> items) {
        Map<String, GameCharacter> charactersById = new HashMap<>();
        for (CharacterData item : items) {
            GameCharacter character = gameCharacterRepository.findById(item.id()).orElseGet(() -> new GameCharacter(item.id(), GAME));
            character.update(item.name(), item.element(), item.weaponType(), item.rarity(), item.role(), item.icon());
            character.changeLevelGroup(item.levelGroup());
            character.changeBaseStats(item.baseStats());
            charactersById.put(item.id(), gameCharacterRepository.save(character));
        }
        return charactersById;
    }
}
