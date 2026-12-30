-- What the user can write about an echo of a character (D156): which one, its set, its main stat and up to five
-- substats. Everything is optional: the echoes saved before stay valid, and the previous version of the backend still
-- works on this schema. Set, main stat and substats need to know which echo it is: the application checks the substats.
ALTER TABLE owned_echo
    ADD COLUMN echo_id   varchar(60) REFERENCES echo (id),
    ADD COLUMN sonata_id varchar(60) REFERENCES sonata (id),
    ADD COLUMN main_stat varchar(40),
    ADD CONSTRAINT owned_echo_details_check CHECK (
        echo_id IS NOT NULL OR (sonata_id IS NULL AND main_stat IS NULL)
    );

-- In percent, or in points for HP, ATK and DEF. They go away with their echo
CREATE TABLE owned_echo_substat (
    owned_echo_id bigint        NOT NULL REFERENCES owned_echo (id) ON DELETE CASCADE,
    position      integer       NOT NULL,
    stat          varchar(40)   NOT NULL,
    value         numeric(5, 1) NOT NULL,
    PRIMARY KEY (owned_echo_id, position),
    CONSTRAINT owned_echo_substat_position_check CHECK (position BETWEEN 0 AND 4),
    CONSTRAINT owned_echo_substat_value_check CHECK (value > 0),
    CONSTRAINT owned_echo_substat_stat_key UNIQUE (owned_echo_id, stat)
);
