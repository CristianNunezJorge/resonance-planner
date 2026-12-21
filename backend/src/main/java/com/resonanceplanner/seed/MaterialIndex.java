package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.Material;
import com.resonanceplanner.catalog.MaterialCategory;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * The materials just loaded, by id and by series and tier (D145). A material that does not exist, or that is of
 * another category, stops the startup with a message that names who uses it.
 */
final class MaterialIndex {

    private final Map<String, Material> byId = new HashMap<>();
    private final Map<SeriesTier, Material> bySeries = new HashMap<>();

    MaterialIndex(Collection<Material> materials) {
        for (Material material : materials) {
            if (byId.put(material.getId(), material) != null) {
                throw new IllegalStateException("materials.json has the id '" + material.getId() + "' twice");
            }
            if (material.getSeries() != null && bySeries.put(
                    new SeriesTier(material.getSeries(), material.getTier()), material) != null) {
                throw new IllegalStateException("materials.json has the tier " + material.getTier() + " of the series '"
                        + material.getSeries() + "' twice");
            }
        }
    }

    int size() {
        return byId.size();
    }

    /** Shell Credit: the only material of the CREDIT category (D93). */
    Material requireCredit() {
        List<Material> credits = byId.values().stream()
                .filter(material -> material.getCategory() == MaterialCategory.CREDIT)
                .toList();
        if (credits.size() != 1) {
            throw new IllegalStateException("materials.json must have exactly one CREDIT material");
        }
        return credits.getFirst();
    }

    Material require(String id, String usedBy) {
        Material material = id == null ? null : byId.get(id);
        if (material == null) {
            throw new IllegalStateException("Unknown material '" + id + "' in " + usedBy
                    + ": check materials.json and the files that use it");
        }
        return material;
    }

    Material require(String id, MaterialCategory category, String usedBy) {
        return requireCategory(require(id, usedBy), category, usedBy);
    }

    Material requireTier(String series, int tier, String usedBy) {
        Material material = bySeries.get(new SeriesTier(series, tier));
        if (material == null) {
            throw new IllegalStateException("Unknown series '" + series + "' or tier " + tier + " in " + usedBy
                    + ": check materials.json and the files that use it");
        }
        return material;
    }

    Material requireTier(String series, int tier, MaterialCategory category, String usedBy) {
        return requireCategory(requireTier(series, tier, usedBy), category, usedBy);
    }

    private static Material requireCategory(Material material, MaterialCategory category, String usedBy) {
        if (material.getCategory() != category) {
            throw new IllegalStateException("The material '" + material.getId() + "' in " + usedBy + " is "
                    + material.getCategory() + ", not " + category);
        }
        return material;
    }

    private record SeriesTier(String series, Integer tier) {}
}
