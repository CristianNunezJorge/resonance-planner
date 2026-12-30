package com.resonanceplanner.catalog.dto;

import com.resonanceplanner.catalog.dto.BuildStatsRequest.SkillLevel;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornEcho;
import com.resonanceplanner.catalog.dto.BuildStatsRequest.WornWeapon;
import java.util.List;

/** What a character wears and unlocked: the same for the one of the request and for its companions (D156). */
public interface EquippedBuild {

    int MAX_ECHOES = 5;
    // Eleven have levels: five main skills, two inherent skills and four stat bonuses
    int MAX_SKILLS = 11;
    int MAX_CHAIN_NODES = 6;
    String LEVEL_MISSING = "Inserisci il livello.";
    String RANK_MISSING = "Inserisci il grado di ascensione.";
    String ECHOES_MISSING = "Inserisci gli eco, anche nessuno.";
    String TOO_MANY_ECHOES = "Un personaggio ha al massimo 5 eco.";
    String TOO_MANY_SKILLS = "Queste abilità sono troppe.";
    String CHAIN_RANGE = "I nodi della catena vanno da 0 a 6.";

    Integer level();

    Integer rank();

    WornWeapon weapon();

    List<WornEcho> echoes();

    List<SkillLevel> skills();

    Integer chainNodes();
}
