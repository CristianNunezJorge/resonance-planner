-- The stats of a weapon at level 1 (D156): the ATK and its secondary stat, in percent (5.4 = 5.4%). The other levels come
-- from these and from the growth in game-rules.json, the same for all. The loader of the catalog fills them; NULL only
-- for a weapon that is no longer in the files.
ALTER TABLE weapon
    ADD COLUMN base_atk integer,
    ADD COLUMN base_secondary numeric(5, 2),
    ADD CONSTRAINT weapon_base_stats_check CHECK (
        (base_atk IS NULL AND base_secondary IS NULL)
        OR (base_atk IS NOT NULL AND base_atk > 0
            AND base_secondary IS NOT NULL AND base_secondary > 0)
    );
