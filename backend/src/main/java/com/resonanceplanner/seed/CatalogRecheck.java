package com.resonanceplanner.seed;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Looks at the catalog once more, a few minutes after the start (D147). During a deploy the old version can wake up
 * and load its own catalog after ours: without this check the old data would stay until the next start. Only once:
 * by then the old version is gone, and two versions that check forever could replace each other's catalog in turn.
 */
@Component
public class CatalogRecheck {

    private static final Logger log = LoggerFactory.getLogger(CatalogRecheck.class);

    private final SeedDataReader seedDataReader;
    private final CatalogSeeder catalogSeeder;

    public CatalogRecheck(SeedDataReader seedDataReader, CatalogSeeder catalogSeeder) {
        this.seedDataReader = seedDataReader;
        this.catalogSeeder = catalogSeeder;
    }

    // Without a fixed delay the job runs a single time
    @Scheduled(initialDelayString = "${app.catalog-recheck-delay:PT5M}")
    public void run() {
        if (catalogSeeder.isUpToDate()) {
            return;
        }
        log.warn("Another version of the application has loaded its catalog after ours: loading ours again");
        catalogSeeder.seed(seedDataReader.read());
    }
}
