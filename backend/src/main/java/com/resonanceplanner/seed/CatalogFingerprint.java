package com.resonanceplanner.seed;

import com.resonanceplanner.catalog.Games;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Tells whether the catalog in the database is already the one of this version of the application (D147). The
 * fingerprint covers the JSON files and also the classes that load them and the migrations: a fix in the loader, or
 * a migration that touches the rows of the catalog, must load again too.
 */
@Component
public class CatalogFingerprint {

    private static final List<String> LOCATIONS = List.of("classpath:data/*.json",
            "classpath:db/migration/*.sql", "classpath:com/resonanceplanner/common/data/*.class",
            "classpath:com/resonanceplanner/seed/*.class", "classpath:com/resonanceplanner/catalog/*.class");

    private final JdbcTemplate jdbcTemplate;
    private final String current;

    public CatalogFingerprint(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.current = compute();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public boolean isAlreadyLoaded() {
        // The old version of a deploy may load its catalog after ours and know nothing of the fingerprint: the ids tell
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject("""
                select exists (select 1 from catalog_load where game_id = ? and fingerprint = ?
                    and last_drop_id = (select max(id) from farming_drop))
                """, Boolean.class, Games.WUTHERING_WAVES, current));
    }

    /** In the transaction of the load: if the load fails, the fingerprint is not saved either. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void save() {
        jdbcTemplate.update("""
                insert into catalog_load (game_id, fingerprint, last_drop_id, loaded_at)
                values (?, ?, (select max(id) from farming_drop), now())
                on conflict (game_id) do update set fingerprint = excluded.fingerprint,
                    last_drop_id = excluded.last_drop_id, loaded_at = excluded.loaded_at
                """, Games.WUTHERING_WAVES, current);
    }

    private static String compute() {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            var resolver = new PathMatchingResourcePatternResolver();
            for (String location : LOCATIONS) {
                Resource[] files = resolver.getResources(location);
                if (files.length == 0) {
                    throw new IllegalStateException("No files in " + location);
                }
                // The order of a folder is not guaranteed
                Arrays.sort(files, Comparator.comparing(Resource::getFilename));
                for (Resource file : files) {
                    digest.update(file.getFilename().getBytes(StandardCharsets.UTF_8));
                    try (InputStream input = file.getInputStream()) {
                        digest.update(input.readAllBytes());
                    }
                }
            }
            return HexFormat.of().formatHex(digest.digest());
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read the files of the catalog", e);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
