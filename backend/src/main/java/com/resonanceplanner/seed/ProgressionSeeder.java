package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.GameCharacterRepository;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.Games;
import com.resonanceplanner.catalog.LevelExp;
import com.resonanceplanner.catalog.LevelExpRepository;
import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.catalog.UpgradeCost;
import com.resonanceplanner.catalog.UpgradeCostRepository;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.catalog.WeaponRepository;
import com.resonanceplanner.seed.SeedData.CharacterData;
import com.resonanceplanner.seed.UpgradeCostData.LineData;
import com.resonanceplanner.seed.UpgradeCostData.UpgradeMaterialsData;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads level-exp.json and upgrade-costs.json (D145), inside the transaction of CatalogSeeder. The cost templates become
 * one row per material for every character and weapon. Both tables are replaced, because no other table uses them. A
 * table or a template that does not reach the maximum level of the game rules stops the startup: the calculations
 * would fail later, in front of a user.
 */
@Component
public class ProgressionSeeder {

    private final LevelExpRepository levelExpRepository;
    private final UpgradeCostRepository upgradeCostRepository;
    private final GameCharacterRepository gameCharacterRepository;
    private final WeaponRepository weaponRepository;
    private final GameRules gameRules;

    public ProgressionSeeder(LevelExpRepository levelExpRepository, UpgradeCostRepository upgradeCostRepository,
            GameCharacterRepository gameCharacterRepository, WeaponRepository weaponRepository, GameRules gameRules) {
        this.levelExpRepository = levelExpRepository;
        this.upgradeCostRepository = upgradeCostRepository;
        this.gameCharacterRepository = gameCharacterRepository;
        this.weaponRepository = weaponRepository;
        this.gameRules = gameRules;
    }

    /** Returns how many levels were written. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int seedLevels(List<LevelExpData> tables) {
        levelExpRepository.deleteAllInBatch();
        List<LevelExp> levels = new ArrayList<>();
        Set<String> found = new HashSet<>();
        for (LevelExpData table : tables) {
            int expected = gameRules.maxLevel(table.track(), table.rarity()) - table.firstLevel();
            if (table.expToNext().size() != expected || !found.add(table.label())) {
                throw new IllegalStateException("level-exp.json needs the table " + table.label() + " once, with "
                        + expected + " levels: found " + table.expToNext().size());
            }
            for (int index = 0; index < table.expToNext().size(); index++) {
                levels.add(new LevelExp(Games.WUTHERING_WAVES, table.track(), table.rarity(),
                        table.firstLevel() + index, table.expToNext().get(index)));
            }
        }
        requireEveryTable(found);
        levelExpRepository.saveAll(levels);
        return levels.size();
    }

    private void requireEveryTable(Set<String> found) {
        Set<String> expected = new HashSet<>(Set.of(ExpTrack.CHARACTER.name()));
        gameRules.weaponMaxLevels().keySet().forEach(rarity -> expected.add(ExpTrack.WEAPON + " " + rarity));
        gameRules.echoMaxLevels().keySet().forEach(rarity -> expected.add(ExpTrack.ECHO + " " + rarity));
        if (!found.equals(expected)) {
            throw new IllegalStateException("level-exp.json needs the tables " + expected + ", found " + found);
        }
    }

    /** The characters and the weapons must already be saved. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void seedCosts(List<UpgradeCostData> templates, List<CharacterData> characters, List<WeaponData> weapons,
            MaterialIndex materials) {
        Map<TemplateKey, UpgradeCostData> byKey = new HashMap<>();
        for (UpgradeCostData template : templates) {
            int expected = gameRules.stepsOf(template.track(), template.rarity());
            if (template.steps().size() != expected
                    || byKey.put(new TemplateKey(template.track(), template.rarity()), template) != null) {
                throw new IllegalStateException("upgrade-costs.json needs " + template.track() + " (rarity "
                        + template.rarity() + ") once, with " + expected + " steps");
            }
        }
        upgradeCostRepository.deleteAllInBatch();
        List<UpgradeCost> costs = new ArrayList<>();
        for (CharacterData item : characters) {
            for (UpgradeTrack track : UpgradeTrack.values()) {
                if (track != UpgradeTrack.WEAPON_ASCENSION) {
                    addCharacterCosts(costs, item, template(byKey, track, null), materials);
                }
            }
        }
        for (WeaponData item : weapons) {
            addWeaponCosts(costs, item, template(byKey, UpgradeTrack.WEAPON_ASCENSION, item.rarity()), materials);
        }
        upgradeCostRepository.saveAll(costs);
    }

    private void addCharacterCosts(List<UpgradeCost> costs, CharacterData item, UpgradeCostData template,
            MaterialIndex materials) {
        var character = gameCharacterRepository.getReferenceById(item.id());
        template.steps().forEach(step -> step.cost().forEach(line -> costs.add(UpgradeCost.ofCharacter(character,
                template.track(), step.step(), materialOf(line, item.materials(), materials, "character " + item.id()),
                line.quantity()))));
    }

    private void addWeaponCosts(List<UpgradeCost> costs, WeaponData item, UpgradeCostData template,
            MaterialIndex materials) {
        var weapon = weaponRepository.getReferenceById(item.id());
        template.steps().forEach(step -> step.cost().forEach(line -> costs.add(UpgradeCost.ofWeapon(weapon,
                step.step(), materialOf(line, item.materials(), materials, "weapon " + item.id()), line.quantity()))));
    }

    private static UpgradeCostData template(Map<TemplateKey, UpgradeCostData> templates, UpgradeTrack track,
            Integer rarity) {
        UpgradeCostData template = templates.get(new TemplateKey(track, rarity));
        if (template == null) {
            throw new IllegalStateException("upgrade-costs.json has no " + track + " for the rarity " + rarity);
        }
        return template;
    }

    private static Material materialOf(LineData line, UpgradeMaterialsData uses, MaterialIndex materials,
            String usedBy) {
        return switch (line.slot()) {
            case SHELL_CREDIT -> materials.requireCredit();
            case BOSS -> materials.require(uses.boss(), MaterialCategory.BOSS_DROP, usedBy);
            case LOCAL_SPECIALTY ->
                    materials.require(uses.localSpecialty(), MaterialCategory.LOCAL_SPECIALTY, usedBy);
            case WEEKLY_BOSS -> materials.require(uses.weeklyBoss(), MaterialCategory.WEEKLY_BOSS_DROP, usedBy);
            case ENEMY ->
                    materials.requireTier(uses.enemySeries(), line.tier(), MaterialCategory.ENEMY_DROP, usedBy);
            case FORGERY ->
                    materials.requireTier(uses.forgerySeries(), line.tier(), MaterialCategory.FORGERY_DROP, usedBy);
        };
    }

    private record TemplateKey(UpgradeTrack track, Integer rarity) {}
}
