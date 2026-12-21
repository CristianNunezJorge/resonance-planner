package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.farming.FarmingCatalog.CostTable;
import com.resonanceplanner.farming.FarmingCatalog.ExpTable;
import com.resonanceplanner.roster.Progress;
import com.resonanceplanner.roster.RosterGoal;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import com.resonanceplanner.roster.RosterGoal.SkillGoal;
import com.resonanceplanner.roster.RosterGoal.WeaponGoal;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.Map;

/**
 * What a goal of the roster needs to go from its present to its end (D112, point 1, D145): levels and ascensions of the
 * character and of its weapon, levels of its skills and echoes. Every EXP is paid in Shell Credit (D93), rounded up for
 * each thing that levels up. Pure calculation, no database. The goal is already valid (D104).
 */
public class NeedCalculator {

    private final FarmingCatalog catalog;

    public NeedCalculator(FarmingCatalog catalog) {
        this.catalog = catalog;
    }

    public Need needOf(RosterGoal goal) {
        Map<String, Long> need = new HashMap<>();
        if (goal.progress() != null) {
            Progress progress = goal.progress();
            addLevels(need, new ExpTable(ExpTrack.CHARACTER, null), progress.currentLevel(), progress.targetLevel());
            addSteps(need, new CostTable(goal.characterId(), UpgradeTrack.CHARACTER_ASCENSION),
                    progress.currentRank(), progress.targetRank());
        }
        for (SkillGoal skill : goal.skills()) {
            addSkill(need, goal.characterId(), skill);
        }
        for (EchoGoal echo : goal.echoes()) {
            addLevels(need, new ExpTable(ExpTrack.ECHO, echo.rarity()), echo.currentLevel(), echo.targetLevel());
        }
        for (WeaponGoal weapon : goal.weapons()) {
            Progress progress = weapon.progress();
            addLevels(need, new ExpTable(ExpTrack.WEAPON, weapon.rarity()), progress.currentLevel(),
                    progress.targetLevel());
            addSteps(need, new CostTable(weapon.weaponId(), UpgradeTrack.WEAPON_ASCENSION), progress.currentRank(),
                    progress.targetRank());
        }
        return new Need(need);
    }

    // The two inherent skills are unlocked once each, and their step is the position; for the others it is the level
    private void addSkill(Map<String, Long> need, String characterId, SkillGoal skill) {
        UpgradeTrack track = UpgradeTrack.of(skill.type());
        CostTable costs = new CostTable(characterId, track);
        if (track != UpgradeTrack.INHERENT_SKILL) {
            addSteps(need, costs, skill.currentLevel(), skill.targetLevel());
        } else if (skill.targetLevel() > skill.currentLevel()) {
            addSteps(need, costs, skill.position() - 1, skill.position());
        }
    }

    private void addLevels(Map<String, Long> need, ExpTable table, int fromLevel, int toLevel) {
        long exp = 0;
        for (int level = fromLevel; level < toLevel; level++) {
            Integer expToNext = catalog.expToNext().getOrDefault(table, Map.of()).get(level);
            if (expToNext == null) {
                throw new IllegalStateException("The EXP table " + table + " has no value for level " + level);
            }
            exp = Math.addExact(exp, expToNext);
        }
        if (exp > 0) {
            need.merge(ExpLine.of(table.track()).id(), exp, Math::addExact);
            need.merge(catalog.creditMaterialId(), creditsFor(table.track(), exp), Math::addExact);
        }
    }

    // Credits are whole: a fraction is rounded up, because it still has to be paid
    private long creditsFor(ExpTrack track, long exp) {
        return BigDecimal.valueOf(exp)
                .multiply(catalog.shellCreditPerExp().get(track))
                .setScale(0, RoundingMode.CEILING)
                .longValueExact();
    }

    // Every step after the present one, up to the goal included. A missing one is an error of the data: counting it as
    // free would hide it
    private void addSteps(Map<String, Long> need, CostTable table, int from, int to) {
        for (int step = from + 1; step <= to; step++) {
            Map<String, Integer> cost = catalog.costs().getOrDefault(table, Map.of()).get(step);
            if (cost == null) {
                throw new IllegalStateException("The catalog has no step " + step + " for " + table);
            }
            cost.forEach((materialId, quantity) -> need.merge(materialId, (long) quantity, Math::addExact));
        }
    }
}
