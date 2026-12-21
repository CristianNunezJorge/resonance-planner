-- The illustration behind the card of a character (D142, point 9): the path of the file in the frontend and the point
-- of the illustration, in percent of its width and height, that the card keeps in view (the face). A character
-- without an illustration has neither: the card then shows the colour of the element with the grid.
ALTER TABLE game_character
    ADD COLUMN banner         varchar(200),
    ADD COLUMN banner_focus_x integer,
    ADD COLUMN banner_focus_y integer,
    ADD CONSTRAINT game_character_banner_check
        CHECK ((banner IS NULL AND banner_focus_x IS NULL AND banner_focus_y IS NULL)
            OR (banner IS NOT NULL AND banner_focus_x IS NOT NULL AND banner_focus_y IS NOT NULL
                AND banner_focus_x BETWEEN 0 AND 100 AND banner_focus_y BETWEEN 0 AND 100));
