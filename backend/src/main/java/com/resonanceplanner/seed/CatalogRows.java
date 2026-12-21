package com.resonanceplanner.seed;

import jakarta.persistence.EntityManager;
import java.util.Collections;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Replaces all the rows of a catalog table that no other table uses (D39, D147). Hibernate would send one insert at a
 * time, because the database chooses the ids; here they travel in groups, so thousands of rows take a moment.
 */
@Component
public class CatalogRows {

    private static final int BATCH_SIZE = 500;

    private final JdbcTemplate jdbcTemplate;
    private final EntityManager entityManager;

    public CatalogRows(JdbcTemplate jdbcTemplate, EntityManager entityManager) {
        this.jdbcTemplate = jdbcTemplate;
        this.entityManager = entityManager;
    }

    /** The rows have the values in the order of the columns. Table and columns are always constants of our code. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void replace(String table, List<String> columns, List<Object[]> rows) {
        // The new rows point to characters, weapons and materials that Hibernate may still have to write
        entityManager.flush();
        jdbcTemplate.update("delete from " + table);
        String values = String.join(", ", Collections.nCopies(columns.size(), "?"));
        String insert = "insert into " + table + " (" + String.join(", ", columns) + ") values (" + values + ")";
        for (int start = 0; start < rows.size(); start += BATCH_SIZE) {
            jdbcTemplate.batchUpdate(insert, rows.subList(start, Math.min(start + BATCH_SIZE, rows.size())));
        }
    }
}
