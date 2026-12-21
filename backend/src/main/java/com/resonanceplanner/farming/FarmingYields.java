package com.resonanceplanner.farming;

import com.resonanceplanner.catalog.MaterialCategory;
import com.resonanceplanner.farming.FarmingCatalog.Drop;
import com.resonanceplanner.farming.FarmingCatalog.MaterialInfo;
import com.resonanceplanner.farming.FarmingCatalog.Source;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * What every source gives in a run, which source is the best for each material (D112, D123) and which materials can
 * cover others: the part of the farming calculation that the planner shares.
 *
 * <p>The quantities are counted in points, so the calculation has no fractions. A point is a hundredth of a unit,
 * because the averages have at most two decimals (D98). In a series synthesized 3 to 1 (D145) a unit of tier 2 is
 * worth 3 of tier 1, and so on: what is left of a tier covers the higher ones, never the lower ones. The materials
 * that give EXP also count on their {@link ExpLine}.
 */
public class FarmingYields {

    // D112, point 4: the sources whose by-products (EXP, credits) help the others come first
    private static final List<MaterialCategory> ORDER = List.of(MaterialCategory.BOSS_DROP,
            MaterialCategory.WEEKLY_BOSS_DROP, MaterialCategory.FORGERY_DROP, MaterialCategory.ENEMY_DROP,
            MaterialCategory.LOCAL_SPECIALTY, MaterialCategory.CHARACTER_EXP, MaterialCategory.WEAPON_EXP,
            MaterialCategory.ECHO_EXP, MaterialCategory.TUNER, MaterialCategory.CREDIT);
    private static final int CENTS_DIGITS = 2;
    // The points of one unit of tier 1, or of a material without a series
    private static final long POINTS_PER_UNIT = 100;
    // How many units of a tier are synthesized into one of the next (D145)
    private static final long SYNTHESIS_RATIO = 3;

    private final FarmingCatalog catalog;
    private final Map<String, Source> sourcesById = new HashMap<>();
    // What one run of each source gives, in points, by material id and by EXP line
    private final Map<String, Map<String, Long>> pointsPerRun = new HashMap<>();
    // For each material of a series, the ids that can cover it: itself, then the lower tiers from the nearest one
    private final Map<String, List<String>> coveredBy = new HashMap<>();

    public FarmingYields(FarmingCatalog catalog) {
        this.catalog = catalog;
        for (Source source : catalog.sources()) {
            sourcesById.put(source.id(), source);
            pointsPerRun.put(source.id(), yieldOf(source));
        }
        for (MaterialInfo material : catalog.materials().values()) {
            if (material.series() != null) {
                coveredBy.put(material.id(), lowerTiersOf(material));
            }
        }
    }

    public FarmingCatalog catalog() {
        return catalog;
    }

    public Source source(String sourceId) {
        Source source = sourcesById.get(sourceId);
        if (source == null) {
            throw new IllegalStateException("The catalog has no farming source " + sourceId);
        }
        return source;
    }

    /** What one run of the source gives, in points, by material id and by EXP line. */
    public Map<String, Long> pointsPerRun(String sourceId) {
        return pointsPerRun.get(source(sourceId).id());
    }

    /** The part of some points that can cover a material: its own, and those of the lower tiers of its series. */
    public long usablePoints(Map<String, Long> points, String materialId) {
        long usable = 0;
        for (String id : coveredBy(materialId)) {
            usable = Math.addExact(usable, points.getOrDefault(id, 0L));
        }
        return usable;
    }

    /**
     * The source that covers the most of the material in a run; on a tie the first id, whatever the catalog order. A
     * weekly boss is the choice only when no other source gives the material: its claims are few (D145).
     */
    public Source bestSourceOf(String materialId) {
        Comparator<Source> mostPoints = Comparator
                .comparingLong((Source source) -> usablePoints(pointsPerRun.get(source.id()), materialId))
                .reversed();
        Comparator<Source> best = Comparator.comparing(Source::isWeekly)
                .thenComparing(mostPoints)
                .thenComparing(Source::id);
        return catalog.sources().stream()
                .filter(source -> usablePoints(pointsPerRun.get(source.id()), materialId) > 0)
                .min(best)
                .orElseThrow(() -> new IllegalStateException("No farming source gives " + materialId));
    }

    /** The points of some units of a material. */
    public long toPoints(String materialId, long units) {
        return Math.multiplyExact(units, pointsPerUnit(materialId));
    }

    /** The units that some missing points are worth, rounded up: a part of a unit still has to be farmed. */
    public long toUnits(String materialId, long points) {
        return Math.ceilDiv(points, pointsPerUnit(materialId));
    }

    /**
     * Uses the available points to cover the missing ones; both maps are lowered by what is used. Each material takes
     * its own points first, then those of the nearest lower tier: this way a tier that covers more is kept as long as
     * possible. The missing materials must be in {@link #order()}, the lower tiers first.
     */
    public void cover(Map<String, Long> missing, Map<String, Long> available) {
        missing.replaceAll((materialId, points) -> {
            long left = points;
            for (String id : coveredBy(materialId)) {
                long used = Math.min(left, available.getOrDefault(id, 0L));
                if (used > 0) {
                    available.merge(id, -used, Math::addExact);
                    left -= used;
                }
            }
            return left;
        });
    }

    /** What the user owns, in points, by material id and by EXP line: a new map, that can be used up. */
    public Map<String, Long> ownedPoints(Map<String, Long> inventory) {
        Map<String, Long> points = new HashMap<>();
        inventory.forEach((materialId, units) -> points.put(materialId, toPoints(materialId, units)));
        for (ExpLine line : ExpLine.values()) {
            points.put(line.id(), toPoints(line.id(), ownedExp(line, inventory)));
        }
        return points;
    }

    /** The order of the calculation (D112, point 4): by category, then by series with the lower tiers first. */
    public Comparator<String> order() {
        return Comparator.comparingInt((String materialId) -> orderOf(categoryOf(materialId)))
                .thenComparing(this::seriesOrId)
                .thenComparingInt(this::tierOf);
    }

    /** What the user owns of a line of the need: the units of a material, or the EXP of all that gives it. */
    public long owned(String materialId, Map<String, Long> inventory) {
        ExpLine line = ExpLine.ofId(materialId);
        return line == null ? inventory.getOrDefault(materialId, 0L) : ownedExp(line, inventory);
    }

    private long ownedExp(ExpLine line, Map<String, Long> inventory) {
        long exp = 0;
        for (MaterialInfo material : catalog.materials().values()) {
            if (expLineOf(material) == line) {
                exp = Math.addExact(exp, Math.multiplyExact(inventory.getOrDefault(material.id(), 0L), material.exp()));
            }
        }
        return exp;
    }

    /** A material of the catalog; a missing one is an error of the data. */
    public MaterialInfo material(String materialId) {
        MaterialInfo material = catalog.materials().get(materialId);
        if (material == null) {
            throw new IllegalStateException("The catalog has no material " + materialId);
        }
        return material;
    }

    /** The category of a line of the need: an EXP line has the one of the materials that give it. */
    public MaterialCategory categoryOf(String materialId) {
        ExpLine line = ExpLine.ofId(materialId);
        return line == null ? material(materialId).category() : line.category();
    }

    /** The name of a line of the need. */
    public String nameOf(String materialId) {
        ExpLine line = ExpLine.ofId(materialId);
        return line == null ? material(materialId).name() : line.label();
    }

    private static int orderOf(MaterialCategory category) {
        int order = ORDER.indexOf(category);
        if (order < 0) {
            throw new IllegalStateException("The farming calculation has no place for the category " + category);
        }
        return order;
    }

    private List<String> coveredBy(String materialId) {
        return coveredBy.getOrDefault(materialId, List.of(materialId));
    }

    private List<String> lowerTiersOf(MaterialInfo material) {
        return catalog.materials().values().stream()
                .filter(other -> material.series().equals(other.series()) && other.tier() <= material.tier())
                .sorted(Comparator.comparing(MaterialInfo::tier).reversed())
                .map(MaterialInfo::id)
                .toList();
    }

    private long pointsPerUnit(String materialId) {
        long points = POINTS_PER_UNIT;
        for (int tier = 1; tier < tierOf(materialId); tier++) {
            points *= SYNTHESIS_RATIO;
        }
        return points;
    }

    // 1 for the materials without a series
    private int tierOf(String materialId) {
        Integer tier = ExpLine.ofId(materialId) != null ? null : material(materialId).tier();
        return tier == null ? 1 : tier;
    }

    private String seriesOrId(String materialId) {
        String name = ExpLine.ofId(materialId) != null ? null : material(materialId).series();
        return name == null ? materialId : name;
    }

    private Map<String, Long> yieldOf(Source source) {
        Map<String, Long> yield = new HashMap<>();
        for (Drop drop : source.drops()) {
            long cents = centsOf(source, drop);
            MaterialInfo material = material(drop.materialId());
            yield.merge(material.id(), Math.multiplyExact(cents, pointsPerUnit(material.id()) / POINTS_PER_UNIT),
                    Math::addExact);
            ExpLine line = expLineOf(material);
            if (line != null) {
                yield.merge(line.id(), Math.multiplyExact(cents, material.exp()), Math::addExact);
            }
        }
        return Map.copyOf(yield);
    }

    // The schema keeps two decimals (D98): a third one is an error of the data, named here instead of a bare failure
    private static long centsOf(Source source, Drop drop) {
        try {
            return drop.avgQuantity().movePointRight(CENTS_DIGITS).longValueExact();
        } catch (ArithmeticException e) {
            throw new IllegalStateException("The average drop of " + drop.materialId() + " in " + source.id()
                    + " has more than " + CENTS_DIGITS + " decimals: " + drop.avgQuantity(), e);
        }
    }

    // The EXP line where a material counts, or null when it gives no EXP
    private static ExpLine expLineOf(MaterialInfo material) {
        return material.exp() == null ? null : ExpLine.ofCategory(material.category());
    }
}
