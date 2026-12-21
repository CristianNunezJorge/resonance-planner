package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.Echo;
import com.resonanceplanner.catalog.EchoRepository;
import com.resonanceplanner.catalog.EchoSkill;
import com.resonanceplanner.catalog.EchoSkillRepository;
import com.resonanceplanner.catalog.Games;
import com.resonanceplanner.catalog.Sonata;
import com.resonanceplanner.catalog.SonataEffect;
import com.resonanceplanner.catalog.SonataEffectRepository;
import com.resonanceplanner.catalog.SonataRepository;
import com.resonanceplanner.catalog.Weapon;
import com.resonanceplanner.catalog.WeaponRefinement;
import com.resonanceplanner.catalog.WeaponRefinementRepository;
import com.resonanceplanner.catalog.WeaponRepository;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads weapons.json, sonatas.json and echoes.json (D145), inside the transaction of CatalogSeeder. Weapons, sets and
 * echoes are updated by id, like the rest of the catalog (D39); the texts of refinements, set effects and echo skills
 * are replaced, because no other table uses them.
 */
@Component
public class EquipmentSeeder {

    private static final Logger log = LoggerFactory.getLogger(EquipmentSeeder.class);

    // The JSON files of data/ are the catalog of Wuthering Waves (D145)
    private static final String GAME = Games.WUTHERING_WAVES;

    private final WeaponRepository weaponRepository;
    private final WeaponRefinementRepository weaponRefinementRepository;
    private final SonataRepository sonataRepository;
    private final SonataEffectRepository sonataEffectRepository;
    private final EchoRepository echoRepository;
    private final EchoSkillRepository echoSkillRepository;

    public EquipmentSeeder(WeaponRepository weaponRepository, WeaponRefinementRepository weaponRefinementRepository,
            SonataRepository sonataRepository, SonataEffectRepository sonataEffectRepository,
            EchoRepository echoRepository, EchoSkillRepository echoSkillRepository) {
        this.weaponRepository = weaponRepository;
        this.weaponRefinementRepository = weaponRefinementRepository;
        this.sonataRepository = sonataRepository;
        this.sonataEffectRepository = sonataEffectRepository;
        this.echoRepository = echoRepository;
        this.echoSkillRepository = echoSkillRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void seed(List<WeaponData> weapons, List<SonataData> sonatas, List<EchoData> echoes) {
        requireUniqueIds("weapons.json", weapons.stream().map(WeaponData::id));
        requireUniqueIds("sonatas.json", sonatas.stream().map(SonataData::id));
        requireUniqueIds("echoes.json", echoes.stream().map(EchoData::id));
        seedWeapons(weapons);
        seedEchoes(echoes, seedSonatas(sonatas));
        warnIfMissing("Weapons", weaponRepository.findAll().stream().map(Weapon::getId),
                weapons.stream().map(WeaponData::id));
        warnIfMissing("Sonatas", sonataRepository.findAll().stream().map(Sonata::getId),
                sonatas.stream().map(SonataData::id));
        warnIfMissing("Echoes", echoRepository.findAll().stream().map(Echo::getId), echoes.stream().map(EchoData::id));
    }

    private void seedWeapons(List<WeaponData> items) {
        weaponRefinementRepository.deleteAllInBatch();
        List<WeaponRefinement> refinements = new ArrayList<>();
        for (WeaponData item : items) {
            Weapon weapon = weaponRepository.findById(item.id()).orElseGet(() -> new Weapon(item.id(), GAME));
            weapon.update(item.name(), item.weaponType(), item.rarity(), item.secondaryStat(), item.effectName(),
                    item.icon());
            Weapon saved = weaponRepository.save(weapon);
            item.refinements().forEach(refinement -> refinements.add(
                    new WeaponRefinement(saved, refinement.refinement(), refinement.description())));
        }
        weaponRefinementRepository.saveAll(refinements);
    }

    private Map<String, Sonata> seedSonatas(List<SonataData> items) {
        sonataEffectRepository.deleteAllInBatch();
        Map<String, Sonata> sonatasById = new HashMap<>();
        List<SonataEffect> effects = new ArrayList<>();
        for (SonataData item : items) {
            Sonata sonata = sonataRepository.findById(item.id()).orElseGet(() -> new Sonata(item.id(), GAME));
            sonata.update(item.name(), item.icon());
            Sonata saved = sonataRepository.save(sonata);
            sonatasById.put(item.id(), saved);
            item.effects().forEach(effect -> effects.add(new SonataEffect(saved, effect.pieces(), effect.description())));
        }
        sonataEffectRepository.saveAll(effects);
        return sonatasById;
    }

    private void seedEchoes(List<EchoData> items, Map<String, Sonata> sonatas) {
        echoSkillRepository.deleteAllInBatch();
        List<EchoSkill> skills = new ArrayList<>();
        for (EchoData item : items) {
            List<Sonata> echoSonatas = item.sonatas().stream()
                    .map(sonataId -> requireSonata(sonatas, sonataId, item.id()))
                    .toList();
            Echo echo = echoRepository.findById(item.id()).orElseGet(() -> new Echo(item.id(), GAME));
            echo.update(item.name(), item.cost(), item.echoClass(), item.minRarity(), item.maxRarity(), item.icon(),
                    echoSonatas);
            Echo saved = echoRepository.save(echo);
            item.skills().forEach(skill -> skills.add(new EchoSkill(saved, skill.rarity(), skill.description())));
        }
        echoSkillRepository.saveAll(skills);
    }

    private static Sonata requireSonata(Map<String, Sonata> sonatas, String sonataId, String echoId) {
        Sonata sonata = sonatas.get(sonataId);
        if (sonata == null) {
            throw new IllegalStateException(
                    "Unknown sonata '" + sonataId + "' in echo " + echoId + ": check sonatas.json and echoes.json");
        }
        return sonata;
    }

    private static void requireUniqueIds(String file, Stream<String> ids) {
        Set<String> seen = new HashSet<>();
        ids.forEach(id -> {
            if (!seen.add(id)) {
                throw new IllegalStateException(file + " has the id '" + id + "' twice");
            }
        });
    }

    // A renamed or removed entry stays in the database: the log says which ones
    private static void warnIfMissing(String kind, Stream<String> idsInDatabase, Stream<String> idsInFile) {
        Set<String> inFile = new HashSet<>(idsInFile.toList());
        List<String> missing = idsInDatabase.filter(id -> !inFile.contains(id)).sorted().toList();
        if (!missing.isEmpty()) {
            log.warn("{} in the database but no longer in the JSON files: {}", kind, missing);
        }
    }
}
