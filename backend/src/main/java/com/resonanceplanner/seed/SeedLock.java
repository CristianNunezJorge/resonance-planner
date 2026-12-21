package com.resonanceplanner.seed;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lets one backend at a time load the startup data (D146). During a deploy the old and the new version can start
 * together on the same database: without the lock both insert the same rows, and the second one stops.
 */
@Component
public class SeedLock {

    // Any number works, as long as nothing else in the application locks the same one
    private static final long LOCK_KEY = 146_039L;

    private final JdbcTemplate jdbcTemplate;

    public SeedLock(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /** Waits for its turn. PostgreSQL releases the lock when the transaction of the caller ends, even if it fails. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void acquire() {
        jdbcTemplate.execute("select pg_advisory_xact_lock(" + LOCK_KEY + ")");
    }
}
