package com.resonanceplanner.roster;

import com.resonanceplanner.catalog.Stat;
import com.resonanceplanner.roster.RosterGoal.EchoGoal;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

/**
 * One of the five echoes of a character of the roster (D145): rarity and levels, which the materials depend on, and
 * what the user wants to write about its stats (D156).
 */
@Entity
@Table(name = "owned_echo")
public class OwnedEcho {

    /** How many echoes a character can wear. */
    public static final int SLOTS = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long ownedCharacterId;

    @Column(nullable = false)
    private int slot;

    @Column(nullable = false)
    private int rarity;

    @Column(nullable = false)
    private int currentLevel;

    @Column(nullable = false)
    private int targetLevel;

    private String echoId;

    private String sonataId;

    @Enumerated(EnumType.STRING)
    private Stat mainStat;

    // Never changed after the creation: a save of the build writes new rows
    @ElementCollection
    @CollectionTable(name = "owned_echo_substat", joinColumns = @JoinColumn(name = "owned_echo_id"))
    @OrderColumn(name = "position")
    private List<OwnedSubstat> substats = new ArrayList<>();

    protected OwnedEcho() {
        // for JPA
    }

    public OwnedEcho(Long ownedCharacterId, EchoGoal goal, EchoDetails details) {
        this.ownedCharacterId = ownedCharacterId;
        this.slot = goal.slot();
        this.rarity = goal.rarity();
        this.currentLevel = goal.currentLevel();
        this.targetLevel = goal.targetLevel();
        this.echoId = details.echoId();
        this.sonataId = details.sonataId();
        this.mainStat = details.mainStat();
        this.substats = new ArrayList<>(details.substats().stream().map(OwnedSubstat::from).toList());
    }

    public Long getOwnedCharacterId() {
        return ownedCharacterId;
    }

    public EchoGoal toGoal() {
        return new EchoGoal(slot, rarity, currentLevel, targetLevel);
    }

    public EchoEntry toEntry() {
        return new EchoEntry(toGoal(), toDetails());
    }

    public EchoDetails toDetails() {
        return new EchoDetails(echoId, sonataId, mainStat, substats.stream().map(OwnedSubstat::toBonus).toList());
    }
}
