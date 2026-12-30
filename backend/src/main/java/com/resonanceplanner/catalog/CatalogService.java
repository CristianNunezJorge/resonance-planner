package com.resonanceplanner.catalog;

import com.resonanceplanner.catalog.dto.CharacterDetailResponse;
import com.resonanceplanner.catalog.dto.CharacterSummaryResponse;
import com.resonanceplanner.catalog.dto.EchoDetailResponse;
import com.resonanceplanner.catalog.dto.EchoSummaryResponse;
import com.resonanceplanner.catalog.dto.EquippedStatValues;
import com.resonanceplanner.catalog.dto.FarmingSourceResponse;
import com.resonanceplanner.catalog.dto.GameRulesResponse;
import com.resonanceplanner.catalog.dto.MaterialResponse;
import com.resonanceplanner.catalog.dto.SonataResponse;
import com.resonanceplanner.catalog.dto.StatValues;
import com.resonanceplanner.catalog.dto.WeaponDetailResponse;
import com.resonanceplanner.catalog.dto.WeaponStatValues;
import com.resonanceplanner.catalog.dto.WeaponSummaryResponse;
import com.resonanceplanner.common.error.FieldValidationException;
import com.resonanceplanner.common.error.NotFoundException;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read-only access to the catalog (D49). The entities become DTOs inside the transaction,
 * because the lazy relations cannot be loaded after it ends (open-in-view is off).
 */
@Service
@Transactional(readOnly = true)
public class CatalogService {

    // The order of the game: the kinds as SkillType lists them, then the position
    private static final Comparator<CharacterSkill> SKILL_ORDER =
            Comparator.comparing(CharacterSkill::getType).thenComparing(CharacterSkill::getPosition);

    // By category; inside it a series from the lowest tier, the EXP materials from the smallest one, then the name
    private static final Comparator<Material> MATERIAL_ORDER = Comparator.comparing(Material::getCategory)
            .thenComparing(Material::getSeries, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Material::getTier, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Material::getExp, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Material::getName);

    private final GameCharacterRepository gameCharacterRepository;
    private final CharacterSkillRepository characterSkillRepository;
    private final ResonanceChainNodeRepository resonanceChainNodeRepository;
    private final MaterialRepository materialRepository;
    private final FarmingSourceRepository farmingSourceRepository;
    private final WeaponRepository weaponRepository;
    private final SonataRepository sonataRepository;
    private final EchoRepository echoRepository;
    private final UpgradeCostRepository upgradeCostRepository;
    private final GameRules gameRules;

    public CatalogService(GameCharacterRepository gameCharacterRepository,
            CharacterSkillRepository characterSkillRepository,
            ResonanceChainNodeRepository resonanceChainNodeRepository, MaterialRepository materialRepository,
            FarmingSourceRepository farmingSourceRepository, WeaponRepository weaponRepository,
            SonataRepository sonataRepository, EchoRepository echoRepository, UpgradeCostRepository upgradeCostRepository,
            GameRules gameRules) {
        this.gameCharacterRepository = gameCharacterRepository;
        this.characterSkillRepository = characterSkillRepository;
        this.resonanceChainNodeRepository = resonanceChainNodeRepository;
        this.materialRepository = materialRepository;
        this.farmingSourceRepository = farmingSourceRepository;
        this.weaponRepository = weaponRepository;
        this.sonataRepository = sonataRepository;
        this.echoRepository = echoRepository;
        this.upgradeCostRepository = upgradeCostRepository;
        this.gameRules = gameRules;
    }

    public List<CharacterSummaryResponse> listCharacters() {
        return gameCharacterRepository.findAllByOrderByNameAsc().stream().map(CharacterSummaryResponse::from).toList();
    }

    public CharacterDetailResponse getCharacter(String id) {
        GameCharacter character = gameCharacterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Personaggio non trovato."));
        List<CharacterSkill> skills = characterSkillRepository.findByCharacterId(id).stream()
                .sorted(SKILL_ORDER)
                .toList();
        return CharacterDetailResponse.from(character, upgradeCostRepository.findAllByCharacterIdOrderByIdAsc(id), skills,
                resonanceChainNodeRepository.findByCharacterIdOrderByPositionAsc(id), gameRules);
    }

    /** The base stats at any level (D156). A level and a rank that cannot be together are refused. */
    public StatValues getCharacterStats(String id, int level, int rank) {
        return StatValues.of(level, baseStatsAt(findCharacter(id), level, rank));
    }

    /** The stats of a character at a level with a weapon at another (D156). The weapon must be of its type. */
    public EquippedStatValues getEquippedStats(String characterId, int level, int rank, String weaponId,
            int weaponLevel, int weaponRank) {
        GameCharacter character = findCharacter(characterId);
        Weapon weapon = findWeapon(weaponId);
        if (weapon.getWeaponType() != character.getWeaponType()) {
            throw new FieldValidationException("weaponId", "Questo personaggio non usa questo tipo di arma.");
        }
        return EquippedStatValues.from(EquippedStats.of(baseStatsAt(character, level, rank),
                gameRules.characterPercents(), weaponStatsAt(weapon, weaponLevel, weaponRank, "weaponLevel"),
                WeaponStat.ofLabel(weapon.getSecondaryStat())));
    }

    private GameCharacter findCharacter(String id) {
        return gameCharacterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Personaggio non trovato."));
    }

    private BaseStats baseStatsAt(GameCharacter character, int level, int rank) {
        if (!gameRules.isLevelOfRank(level, rank)) {
            throw new FieldValidationException("level", "Questo livello non esiste con questo grado di ascensione.");
        }
        if (character.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questo personaggio non sono disponibili.");
        }
        return gameRules.statsAt(character.getBaseStats(), level, rank);
    }

    public List<WeaponSummaryResponse> listWeapons() {
        return weaponRepository.findAllByOrderByRarityDescNameAsc().stream()
                .map(weapon -> WeaponSummaryResponse.from(weapon, gameRules))
                .toList();
    }

    public WeaponDetailResponse getWeapon(String id) {
        return weaponRepository.findWithRefinementsById(id)
                .map(weapon -> WeaponDetailResponse.from(weapon,
                        upgradeCostRepository.findAllByWeaponIdOrderByIdAsc(id), gameRules))
                .orElseThrow(() -> new NotFoundException("Arma non trovata."));
    }

    /** The stats of a weapon at any level (D156). A level and a rank that cannot be together are refused. */
    public WeaponStatValues getWeaponStats(String id, int level, int rank) {
        return WeaponStatValues.of(level, weaponStatsAt(findWeapon(id), level, rank, "level"));
    }

    private Weapon findWeapon(String id) {
        return weaponRepository.findById(id).orElseThrow(() -> new NotFoundException("Arma non trovata."));
    }

    // levelField is the name of the level in the request, for the message of the error
    private WeaponStats weaponStatsAt(Weapon weapon, int level, int rank, String levelField) {
        if (!gameRules.isLevelOfWeaponRank(level, rank, weapon.getRarity())) {
            throw new FieldValidationException(levelField,
                    "Questa arma non ha questo livello con questo grado di ascensione.");
        }
        if (weapon.getBaseStats() == null) {
            throw new NotFoundException("Le statistiche di questa arma non sono disponibili.");
        }
        return gameRules.weaponStatsAt(weapon.getBaseStats(), level, rank);
    }

    public List<SonataResponse> listSonatas() {
        return sonataRepository.findAllByOrderByNameAsc().stream().map(SonataResponse::from).toList();
    }

    public List<EchoSummaryResponse> listEchoes() {
        return echoRepository.findAllByOrderByCostDescNameAsc().stream().map(EchoSummaryResponse::from).toList();
    }

    public EchoDetailResponse getEcho(String id) {
        return echoRepository.findWithSkillsById(id)
                .map(EchoDetailResponse::from)
                .orElseThrow(() -> new NotFoundException("Eco non trovato."));
    }

    public List<MaterialResponse> listMaterials() {
        return materialRepository.findAll().stream().sorted(MATERIAL_ORDER).map(MaterialResponse::from).toList();
    }

    public List<FarmingSourceResponse> listFarmingSources() {
        return farmingSourceRepository.findAllByOrderByTypeAscNameAsc().stream().map(FarmingSourceResponse::from).toList();
    }

    public GameRulesResponse getRules() {
        return GameRulesResponse.from(gameRules);
    }

    /** Id → name of every character, for the files that show names instead of ids (D133). */
    public Map<String, String> characterNames() {
        return gameCharacterRepository.findAllByOrderByNameAsc().stream()
                .collect(Collectors.toUnmodifiableMap(GameCharacter::getId, GameCharacter::getName));
    }

    /** Id → name of every farming source, without loading the drops (D133). */
    public Map<String, String> farmingSourceNames() {
        return farmingSourceRepository.findAllByOrderByIdAsc().stream()
                .collect(Collectors.toUnmodifiableMap(FarmingSource::getId, FarmingSource::getName));
    }
}
