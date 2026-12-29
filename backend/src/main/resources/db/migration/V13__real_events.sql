-- Real events with real dates (D152). The three invented demo events go away: the tasks already planned on them
-- stay, without the link (ON DELETE SET NULL).
DELETE FROM game_event WHERE code IN ('bountiful-crescendo', 'lament-recon-solaris-soldier', 'by-moons-grace');

ALTER TABLE game_event
    DROP CONSTRAINT game_event_type_check,
    ADD CONSTRAINT game_event_type_check CHECK (type IN ('COMBAT_STAGES', 'DOUBLE_DROP', 'POINTS_SHOP', 'LOGIN',
        'STORY', 'LEISURE', 'EXPLORATION'));

-- An effect can boost several types of source, which share its daily limit: one row for each type
CREATE TABLE event_effect_source (
    event_id    bigint      NOT NULL REFERENCES game_event (id) ON DELETE CASCADE,
    source_type varchar(30) NOT NULL,
    PRIMARY KEY (event_id, source_type),
    CONSTRAINT event_effect_source_type_check CHECK (source_type IN ('SIMULATION_TRAINING', 'FORGERY_CHALLENGE',
        'BOSS_CHALLENGE', 'WEEKLY_CHALLENGE', 'TACET_FIELD', 'OVERWORLD_ENEMIES', 'OVERWORLD_COLLECTION'))
);

INSERT INTO event_effect_source (event_id, source_type)
SELECT id, effect_source_type FROM game_event WHERE effect_source_type IS NOT NULL;

ALTER TABLE game_event
    DROP CONSTRAINT game_event_effect_check,
    DROP CONSTRAINT game_event_effect_source_type_check,
    DROP COLUMN effect_source_type,
    -- Effect type and multiplier are both empty or both filled in (D94)
    ADD CONSTRAINT game_event_effect_check CHECK (
        (effect_type IS NULL AND effect_multiplier IS NULL AND effect_daily_limit IS NULL)
        OR
        (effect_type IS NOT NULL AND effect_multiplier IS NOT NULL)
    );
