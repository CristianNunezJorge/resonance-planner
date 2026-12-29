-- The illustrations of the characters are gone: the cards use our own drawings of the elements (D148), and no version
-- of the application after that change reads or writes these columns. The check of V5 goes away first: it uses all three
ALTER TABLE game_character
    DROP CONSTRAINT game_character_banner_check,
    DROP COLUMN banner,
    DROP COLUMN banner_focus_x,
    DROP COLUMN banner_focus_y;
