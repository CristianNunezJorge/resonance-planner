-- The catalog is loaded again only when its files or the code that loads them change (D147):
-- the free hosting starts the application many times a day, and loading everything takes long.
CREATE TABLE catalog_load (
    game_id     varchar(30) PRIMARY KEY REFERENCES game (id),
    -- SHA-256 of the files, in hexadecimal
    fingerprint char(64)    NOT NULL,
    -- The highest id of farming_drop after the load. Every load writes new ids: if this is no longer the highest,
    -- another version of the application has loaded its own catalog in the meantime
    last_drop_id bigint     NOT NULL,
    loaded_at   timestamptz NOT NULL
);
