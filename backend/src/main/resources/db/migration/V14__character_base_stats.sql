-- The stats of a character at level 1, before weapon and echoes (D154): the stats at the maximum level come from these
-- and from the growth in game-rules.json, the same for all. The loader of the catalog fills them; NULL only for a
-- character that is no longer in the files. The defence can be 0, like the one of Jingran.
ALTER TABLE game_character
    ADD COLUMN base_hp integer,
    ADD COLUMN base_atk integer,
    ADD COLUMN base_def integer,
    ADD CONSTRAINT game_character_base_stats_check CHECK (
        (base_hp IS NULL AND base_atk IS NULL AND base_def IS NULL)
        OR (base_hp IS NOT NULL AND base_hp > 0
            AND base_atk IS NOT NULL AND base_atk > 0
            AND base_def IS NOT NULL AND base_def >= 0)
    );
