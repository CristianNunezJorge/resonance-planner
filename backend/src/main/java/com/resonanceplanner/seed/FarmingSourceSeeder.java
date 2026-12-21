package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.FarmingDrop;
import com.resonanceplanner.catalog.FarmingDropRepository;
import com.resonanceplanner.catalog.FarmingSource;
import com.resonanceplanner.catalog.FarmingSourceRepository;
import com.resonanceplanner.catalog.Games;
import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.seed.FarmingRewardData.DropData;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads farming-sources.json and farming-rewards.json (D145), inside the transaction of CatalogSeeder: the rewards of
 * a kind become the drops of each of its sources, for every SOL3 phase. The sources are updated by id, the drops are
 * replaced (D39).
 */
@Component
public class FarmingSourceSeeder {

    private final FarmingSourceRepository farmingSourceRepository;
    private final FarmingDropRepository farmingDropRepository;

    public FarmingSourceSeeder(FarmingSourceRepository farmingSourceRepository,
            FarmingDropRepository farmingDropRepository) {
        this.farmingSourceRepository = farmingSourceRepository;
        this.farmingDropRepository = farmingDropRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void seed(List<FarmingSourceData> sources, List<FarmingRewardData> rewards, MaterialIndex materials) {
        Map<String, FarmingRewardData> rewardsById = new HashMap<>();
        rewards.forEach(reward -> rewardsById.put(reward.id(), reward));
        farmingDropRepository.deleteAllInBatch();
        List<FarmingDrop> drops = new ArrayList<>();
        for (FarmingSourceData item : sources) {
            FarmingRewardData reward = rewardsById.get(item.rewards());
            if (reward == null) {
                throw new IllegalStateException("Unknown rewards '" + item.rewards() + "' in farming source "
                        + item.id() + ": check farming-rewards.json");
            }
            FarmingSource source = farmingSourceRepository.findById(item.id())
                    .orElseGet(() -> new FarmingSource(item.id(), Games.WUTHERING_WAVES));
            source.update(item.name(), item.type(), item.waveplateCost(), item.minutesPerRun());
            FarmingSource saved = farmingSourceRepository.save(source);
            reward.phases().forEach(phase -> phase.drops().forEach(drop -> drops.add(new FarmingDrop(saved,
                    materialOf(drop, item, materials), drop.avgQuantity(), drop.estimated(), phase.sol3Phase()))));
        }
        farmingDropRepository.saveAll(drops);
    }

    private static Material materialOf(DropData drop, FarmingSourceData source, MaterialIndex materials) {
        String usedBy = "farming source " + source.id();
        if (drop.materialId() != null) {
            return materials.require(drop.materialId(), usedBy);
        }
        return drop.tier() != null
                ? materials.requireTier(source.series(), drop.tier(), usedBy)
                : materials.require(source.uniqueMaterial(), usedBy);
    }
}
