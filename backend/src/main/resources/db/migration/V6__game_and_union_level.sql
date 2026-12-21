-- The game in the catalog, and the Union Level of the user (D145, card A04).
--
-- Every table of the catalog and the events says which game its rows belong to. The ids stay unique across the whole
-- site, so the data of today keeps its ids. The user data has no game column: it gets the game from the character or
-- the material it points to. The game row is written here and not by the JSON loader (D39): the rows of today need it
-- for their foreign key while this migration runs.
CREATE TABLE game (
    id   varchar(30)  PRIMARY KEY,
    name varchar(100) NOT NULL
);

INSERT INTO game (id, name) VALUES ('wuwa', 'Wuthering Waves');

-- The default fills the rows of today, then it goes away: from now on every new row must say its game
ALTER TABLE material ADD COLUMN game_id varchar(30) NOT NULL DEFAULT 'wuwa' REFERENCES game (id);
ALTER TABLE material ALTER COLUMN game_id DROP DEFAULT;

ALTER TABLE farming_source ADD COLUMN game_id varchar(30) NOT NULL DEFAULT 'wuwa' REFERENCES game (id);
ALTER TABLE farming_source ALTER COLUMN game_id DROP DEFAULT;

ALTER TABLE level_exp ADD COLUMN game_id varchar(30) NOT NULL DEFAULT 'wuwa' REFERENCES game (id);
ALTER TABLE level_exp ALTER COLUMN game_id DROP DEFAULT;

ALTER TABLE game_character ADD COLUMN game_id varchar(30) NOT NULL DEFAULT 'wuwa' REFERENCES game (id);
ALTER TABLE game_character ALTER COLUMN game_id DROP DEFAULT;

ALTER TABLE game_event ADD COLUMN game_id varchar(30) NOT NULL DEFAULT 'wuwa' REFERENCES game (id);
ALTER TABLE game_event ALTER COLUMN game_id DROP DEFAULT;

-- Optional: empty until the user writes it in the profile. It decides the ascension ranks a character can have today
-- (and, from A05, the SOL3 phase of the rewards); its maximum is a game rule (D33), not a limit of the schema
ALTER TABLE users ADD COLUMN union_level integer,
    ADD CONSTRAINT users_union_level_check CHECK (union_level IS NULL OR union_level >= 1);
