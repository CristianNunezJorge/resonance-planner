-- Characters that share level and ascensions, like the four Rovers of the game (D147): the same text for all of them,
-- NULL for the others. The loader of the catalog fills it.
ALTER TABLE game_character ADD COLUMN level_group varchar(60);
