package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.ExpTrack;
import com.resonanceplanner.catalog.FarmingDrop;
import com.resonanceplanner.catalog.FarmingDropRepository;
import com.resonanceplanner.catalog.FarmingSource;
import com.resonanceplanner.catalog.FarmingSourceRepository;
import com.resonanceplanner.catalog.GameRules;
import com.resonanceplanner.catalog.LevelExp;
import com.resonanceplanner.catalog.LevelExpRepository;
import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialRepository;
import com.resonanceplanner.catalog.UpgradeCost;
import com.resonanceplanner.catalog.UpgradeCostRepository;
import com.resonanceplanner.catalog.UpgradeTrack;
import com.resonanceplanner.farming.FarmingCatalog.Ascension;
import com.resonanceplanner.farming.FarmingCatalog.Drop;
import com.resonanceplanner.farming.FarmingCatalog.MaterialInfo;
import com.resonanceplanner.farming.FarmingCatalog.Source;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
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

    /** The catalog as a user with this Union Level sees it: the level decides the drops (D145), null is allowed. */
    public FarmingCatalog load(Integer unionLevel) {
        Map<Integer, Integer> expToNext = new HashMap<>();
        for (LevelExp level : levelExpRepository.findAllByTrack(ExpTrack.CHARACTER)) {
            expToNext.put(level.getLevel(), level.getExpToNext());
        }
        Map<String, MaterialInfo> materials = new HashMap<>();
        for (Material material : materialRepository.findAll()) {
            materials.put(material.getId(), new MaterialInfo(material.getId(), material.getName(),
                    material.getCategory(), material.getExp(), material.getSeries(), material.getTier()));
        }
        List<Source> sources = sources(gameRules.sol3PhaseOf(unionLevel));
        // 240: the Waveplate that regenerate in a day, one every 6 minutes (D28)
        int waveplatesPerDay = MINUTES_PER_DAY / gameRules.waveplate().regenMinutes();
        return new FarmingCatalog(expToNext, ascensions(), materials, sources,
                gameRules.shellCreditPerExp().get(ExpTrack.CHARACTER), waveplatesPerDay);
    }

    // The costs are one row per material: grouped by character, then by rank
    private Map<String, List<Ascension>> ascensions() {
        Map<String, Map<Integer, Map<String, Integer>>> costs = new HashMap<>();
        for (UpgradeCost cost : upgradeCostRepository.findAllByTrackOrderByIdAsc(UpgradeTrack.CHARACTER_ASCENSION)) {
            costs.computeIfAbsent(cost.getCharacter().getId(), id -> new TreeMap<>())
                    .computeIfAbsent(cost.getStep(), rank -> new HashMap<>())
                    .put(cost.getMaterial().getId(), cost.getQuantity());
        }
        Map<String, List<Ascension>> ascensions = new HashMap<>();
        costs.forEach((characterId, byRank) -> {
            List<Ascension> list = new ArrayList<>();
            byRank.forEach((rank, cost) -> list.add(new Ascension(rank, cost)));
            ascensions.put(characterId, list);
        });
        return ascensions;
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
