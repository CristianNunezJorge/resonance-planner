package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.FarmingDrop;
import com.resonanceplanner.catalog.FarmingDropRepository;
import com.resonanceplanner.catalog.FarmingSourceRepository;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.LevelExp;
import com.resonanceplanner.catalog.LevelExpRepository;
import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialRepository;
import com.resonanceplanner.catalog.UpgradeCost;
import com.resonanceplanner.catalog.UpgradeCostRepository;
import com.resonanceplanner.farming.FarmingCatalog.CostTable;
import com.resonanceplanner.farming.FarmingCatalog.Drop;
import com.resonanceplanner.farming.FarmingCatalog.ExpTable;
import com.resonanceplanner.farming.FarmingCatalog.MaterialInfo;
import com.resonanceplanner.farming.FarmingCatalog.Source;
import com.resonanceplanner.roster.RosterGoal;
import com.resonanceplanner.roster.RosterGoal.WeaponGoal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * Reads from the database the part of the catalog that the farming calculation needs, in five queries. It must run
 * inside a transaction: the entities become plain values here.
 */
@Component
public class FarmingCatalogLoader {

    private static final int MINUTES_PER_DAY = 24 * 60;

    private final LevelExpRepository levelExpRepository;
    private final UpgradeCostRepository upgradeCostRepository;
    private final MaterialRepository materialRepository;
    private final FarmingSourceRepository farmingSourceRepository;
    private final FarmingDropRepository farmingDropRepository;
    private final GameRules gameRules;

    public FarmingCatalogLoader(LevelExpRepository levelExpRepository,
            UpgradeCostRepository upgradeCostRepository, MaterialRepository materialRepository,
            FarmingSourceRepository farmingSourceRepository, FarmingDropRepository farmingDropRepository,
            GameRules gameRules) {
        this.levelExpRepository = levelExpRepository;
        this.upgradeCostRepository = upgradeCostRepository;
        this.materialRepository = materialRepository;
        this.farmingSourceRepository = farmingSourceRepository;
        this.farmingDropRepository = farmingDropRepository;
        this.gameRules = gameRules;
    }

    /**
     * The catalog as a user with this Union Level sees it: the level decides the drops (D145), null is allowed. The
     * costs are only those of the characters and weapons of the goals: the calculation needs no others.
     */
    public FarmingCatalog load(Integer unionLevel, List<RosterGoal> goals) {
        Map<ExpTable, Map<Integer, Integer>> expToNext = new HashMap<>();
        for (LevelExp level : levelExpRepository.findAll()) {
            expToNext.computeIfAbsent(new ExpTable(level.getTrack(), level.getRarity()), table -> new HashMap<>())
                    .put(level.getLevel(), level.getExpToNext());
        }
        Map<String, MaterialInfo> materials = new HashMap<>();
        for (Material material : materialRepository.findAll()) {
            materials.put(material.getId(), new MaterialInfo(material.getId(), material.getName(),
                    material.getCategory(), material.getExp(), material.getSeries(), material.getTier()));
        }
        List<Source> sources = sources(gameRules.sol3PhaseOf(unionLevel));
        // 240: the Waveplate that regenerate in a day, one every 6 minutes (D28)
        int waveplatesPerDay = MINUTES_PER_DAY / gameRules.waveplate().regenMinutes();
        return new FarmingCatalog(expToNext, costsOf(goals), materials, sources, gameRules.shellCreditPerExp(),
                waveplatesPerDay, gameRules.weeklyBossClaims());
    }

    // The costs are one row per material: grouped by character or weapon and track, then by step
    private Map<CostTable, Map<Integer, Map<String, Integer>>> costsOf(List<RosterGoal> goals) {
        Set<String> characterIds = goals.stream().map(RosterGoal::characterId).filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Set<String> weaponIds = goals.stream().flatMap(goal -> goal.weapons().stream()).map(WeaponGoal::weaponId)
                .collect(Collectors.toSet());
        Map<CostTable, Map<Integer, Map<String, Integer>>> costs = new HashMap<>();
        for (UpgradeCost cost : upgradeCostRepository.findAllOf(characterIds, weaponIds)) {
            String ownerId = cost.getCharacter() == null ? cost.getWeapon().getId() : cost.getCharacter().getId();
            costs.computeIfAbsent(new CostTable(ownerId, cost.getTrack()), table -> new HashMap<>())
                    .computeIfAbsent(cost.getStep(), step -> new HashMap<>())
                    .put(cost.getMaterial().getId(), cost.getQuantity());
        }
        return costs;
    }

    private List<Source> sources(int sol3Phase) {
        Map<String, List<Drop>> drops = new HashMap<>();
        for (FarmingDrop drop : farmingDropRepository.findAllBySol3PhaseOrderByIdAsc(sol3Phase)) {
            drops.computeIfAbsent(drop.getFarmingSource().getId(), id -> new ArrayList<>())
                    .add(new Drop(drop.getMaterial().getId(), drop.getAvgQuantity(), drop.isEstimated()));
        }
        return farmingSourceRepository.findAllByOrderByIdAsc().stream()
                .map(source -> new Source(source.getId(), source.getName(), source.getType(),
                        source.getWaveplateCost(), source.getMinutesPerRun(),
                        drops.getOrDefault(source.getId(), List.of())))
                .toList();
    }
}
