package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * An echo of the catalog (D145): cost, class, the rarities it can have, the sonata sets it can belong to and the text
 * of its skill for each rarity. Its stats are random: the ones it can have are in EchoStatRules (D156).
 */
@Entity
@Table(name = "echo")
public class Echo {

    @Id
    private String id;

    // The game of the row (D145): written when the row is created, it never changes
    @Column(name = "game_id", nullable = false, updatable = false)
    private String gameId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer cost;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EchoClass echoClass;

    @Column(nullable = false)
    private Integer minRarity;

    @Column(nullable = false)
    private Integer maxRarity;

    private String icon;

    @ManyToMany
    @JoinTable(name = "echo_sonata", joinColumns = @JoinColumn(name = "echo_id"),
            inverseJoinColumns = @JoinColumn(name = "sonata_id"))
    @OrderBy("name")
    private Set<Sonata> sonatas = new LinkedHashSet<>();

    // Read-only side: the skills are written by the startup loader
    @OneToMany(mappedBy = "echo")
    @OrderBy("rarity")
    private List<EchoSkill> skills = new ArrayList<>();

    protected Echo() {
        // for JPA
    }

    public Echo(String id, String gameId) {
        this.id = id;
        this.gameId = gameId;
    }

    /** Copies the values of the JSON file: used both for new and for existing echoes (D39). */
    public void update(String name, int cost, EchoClass echoClass, int minRarity, int maxRarity, String icon,
            Collection<Sonata> sonatas) {
        this.name = name;
        this.cost = cost;
        this.echoClass = echoClass;
        this.minRarity = minRarity;
        this.maxRarity = maxRarity;
        this.icon = icon;
        // The same collection object: Hibernate writes only the rows of echo_sonata that changed
        this.sonatas.retainAll(sonatas);
        this.sonatas.addAll(sonatas);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Integer getCost() {
        return cost;
    }

    public EchoClass getEchoClass() {
        return echoClass;
    }

    public Integer getMinRarity() {
        return minRarity;
    }

    public Integer getMaxRarity() {
        return maxRarity;
    }

    public String getIcon() {
        return icon;
    }

    public Set<Sonata> getSonatas() {
        return Collections.unmodifiableSet(sonatas);
    }

    public boolean canHave(String sonataId) {
        return sonatas.stream().anyMatch(sonata -> sonata.getId().equals(sonataId));
    }

    public List<EchoSkill> getSkills() {
        return Collections.unmodifiableList(skills);
    }
}
