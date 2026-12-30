package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.EchoStatRules.MainStat;
import com.resonanceplanner.catalog.EchoStatRules.Substat;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/** Which stats an echo can have and how much they are worth (D156), with no database. */
@Component
public class EchoStatCalculator {

    private static final BigDecimal PERCENT = BigDecimal.valueOf(100);
    private static final int PRECISE_DECIMALS = 6;

    private final EchoStatRules rules;

    public EchoStatCalculator(EchoStatRules rules) {
        this.rules = rules;
    }

    /** Every wrong field with its message, after the prefix of the echo in the request. The level must exist. */
    public Map<String, String> problems(String prefix, Echo echo, EchoBuild build) {
        Map<String, String> problems = new LinkedHashMap<>();
        if (build.rarity() < echo.getMinRarity() || build.rarity() > echo.getMaxRarity()) {
            problems.put(prefix + "rarity", "Questo eco non ha questa rarità.");
        }
        if (build.mainStat() != null && rules.mainStat(echo.getCost(), build.mainStat()).isEmpty()) {
            problems.put(prefix + "mainStat", "Un eco di costo " + echo.getCost()
                    + " non ha questa statistica principale.");
        }
        problems.putAll(substatProblems(prefix, build));
        return problems;
    }

    private Map<String, String> substatProblems(String prefix, EchoBuild build) {
        Map<String, String> problems = new LinkedHashMap<>();
        int allowed = rules.substatsAt(build.rarity(), build.level());
        if (build.substats().size() > allowed) {
            problems.put(prefix + "substats", "Statistiche secondarie possibili a questo livello: " + allowed + ".");
        }
        Set<Stat> found = EnumSet.noneOf(Stat.class);
        for (int index = 0; index < build.substats().size(); index++) {
            StatBonus substat = build.substats().get(index);
            String field = prefix + "substats[" + index + "].";
            Optional<Substat> rule = rules.substat(substat.stat());
            if (rule.isEmpty()) {
                problems.put(field + "stat", "Questa statistica non può essere una secondaria.");
            } else if (!found.add(substat.stat())) {
                problems.put(field + "stat", "Questa statistica secondaria c'è due volte.");
            } else if (!rule.get().allows(substat.value())) {
                problems.put(field + "value", "Questo valore non esiste nel gioco.");
            }
        }
        return problems;
    }

    /** Empty if a character can wear echoes with this total cost. */
    public Optional<String> costProblem(int totalCost) {
        return totalCost <= rules.maxTotalCost() ? Optional.empty()
                : Optional.of("Il costo totale degli eco è " + totalCost + ": il massimo è " + rules.maxTotalCost()
                        + ".");
    }

    /** The main stat at the level of the echo, or null if it is not written. */
    public StatBonus mainOf(Echo echo, EchoBuild build) {
        return build.mainStat() == null ? null
                : rules.mainStat(echo.getCost(), build.mainStat())
                        .map(stat -> rules.valueAt(stat, build.rarity(), build.level()))
                        .orElseThrow();
    }

    /** The second stat, always the same for a cost. */
    public StatBonus secondOf(Echo echo, int rarity, int level) {
        return rules.valueAt(rules.ofCost(echo.getCost()).secondStat(), rarity, level);
    }

    /** Every main stat that the echo can have, at a rarity and level. */
    public List<StatBonus> mainStatsOf(Echo echo, int rarity, int level) {
        List<MainStat> stats = rules.ofCost(echo.getCost()).mainStats();
        return stats.stream().map(stat -> rules.valueAt(stat, rarity, level)).toList();
    }

    /** Everything the echo adds to its character. */
    public List<StatBonus> gainsOf(Echo echo, EchoBuild build) {
        List<StatBonus> gains = new ArrayList<>(build.substats());
        Stream.of(Optional.ofNullable(mainOf(echo, build)), Optional.of(secondOf(echo, build.rarity(), build.level())))
                .flatMap(Optional::stream)
                .forEach(gains::add);
        return gains;
    }

    /** How near a substat is to its highest value, in percent. */
    public BigDecimal qualityOf(StatBonus substat) {
        BigDecimal highest = rules.substat(substat.stat()).orElseThrow().highest();
        return substat.value().multiply(PERCENT).divide(highest, PRECISE_DECIMALS, RoundingMode.HALF_UP);
    }

    /**
     * How near the substats are to the best ones an echo can have, in percent. The ones that are missing count as zero,
     * also when the rarity has fewer than the others: so two echoes of any rarity can be compared.
     */
    public BigDecimal qualityOf(EchoBuild build) {
        int most = Collections.max(rules.maxSubstats().values());
        return build.substats().stream().map(this::qualityOf).reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(most), PRECISE_DECIMALS, RoundingMode.HALF_UP);
    }
}
