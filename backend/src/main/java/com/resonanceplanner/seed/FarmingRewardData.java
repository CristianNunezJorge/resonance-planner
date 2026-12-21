package com.resonanceplanner.seed;

import static com.resonanceplanner.seed.DataChecks.readOnly;
import static com.resonanceplanner.seed.DataChecks.requireId;

import java.math.BigDecimal;
import java.util.List;

/** The average rewards of a kind of farming source for each SOL3 phase (D145), from farming-rewards.json. */
public record FarmingRewardData(String id, List<PhaseData> phases) {

    static final int SOL3_PHASES = 8;

    public FarmingRewardData {
        phases = readOnly(phases);
        requireId(id, "Farming reward '" + id + "'");
        if (phases.size() != SOL3_PHASES) {
            throw new IllegalStateException("The rewards '" + id + "' need the phases from 1 to " + SOL3_PHASES);
        }
        for (int index = 0; index < SOL3_PHASES; index++) {
            Integer phase = phases.get(index).sol3Phase();
            if (phase == null || phase != index + 1) {
                throw new IllegalStateException("The rewards '" + id + "' need the phases in order, found " + phase);
            }
        }
    }

    public record PhaseData(Integer sol3Phase, List<DropData> drops) {

        public PhaseData {
            drops = readOnly(drops);
        }
    }

    /** One material: a fixed one (materialId), the unique one of the source, or a tier of its series. */
    public record DropData(String materialId, Boolean unique, Integer tier, BigDecimal avgQuantity,
            boolean estimated) {

        public DropData {
            int kinds = (materialId == null ? 0 : 1) + (Boolean.TRUE.equals(unique) ? 1 : 0) + (tier == null ? 0 : 1);
            if (kinds != 1 || avgQuantity == null) {
                throw new IllegalStateException("A reward needs avgQuantity and one of materialId, unique and tier:"
                        + " found materialId " + materialId + ", unique " + unique + ", tier " + tier);
            }
        }
    }
}
