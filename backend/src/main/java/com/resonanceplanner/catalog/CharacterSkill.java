package com.resonanceplanner.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * A node of the skill tree of a character (D145). The id is built by the loader from character, type and position
 * ("jinhsi-inherent-skill-2"), so it stays the same at every start. Stat bonuses have no name and no description:
 * the wiki does not say which stat each one gives.
 */
@Entity
@Table(name = "character_skill")
public class CharacterSkill {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "character_id", updatable = false)
    private GameCharacter character;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private SkillType type;

    // 1 for the only skill of a type, 1 and 2 for the inherent skills, 1 to 4 for the stat bonuses
    @Column(nullable = false, updatable = false)
    private Integer position;

    private String name;

    private String description;

    protected CharacterSkill() {
        // for JPA
    }

    public CharacterSkill(String id, GameCharacter character, SkillType type, int position) {
        this.id = id;
        this.character = character;
        this.type = type;
        this.position = position;
    }

    /** The readable id of a node: the same at every start of the application. */
    public static String idOf(String characterId, SkillType type, int position) {
        return characterId + "-" + type.name().toLowerCase().replace('_', '-') + "-" + position;
    }

    /** Copies the texts of the JSON file (D39); both null for a stat bonus. */
    public void update(String name, String description) {
        this.name = name;
        this.description = description;
    }

    public String getId() {
        return id;
    }

    public GameCharacter getCharacter() {
        return character;
    }

    public SkillType getType() {
        return type;
    }

    public Integer getPosition() {
        return position;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }
}
