package com.resonanceplanner.common.data;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Reads the JSON files of the data/ folder (D26). Stricter than the API: a mistyped key stops the
 * startup instead of becoming an empty value, and every error names the file.
 */
@Component
public class DataFileReader {

    private static final String DATA_FOLDER = "data/";

    // Not Spring's mapper: its limits on the size of a document protect the API from huge requests (D110), while our
    // own files are bigger (all the weapons are about 180 KB). Unknown keys and 12.5 for a whole number are errors
    private final JsonMapper jsonMapper = JsonMapper.builder()
            .enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
            .disable(DeserializationFeature.ACCEPT_FLOAT_AS_INT)
            .build();

    public <T> T read(String fileName, TypeReference<T> type) {
        String path = DATA_FOLDER + fileName;
        try (InputStream input = new ClassPathResource(path).getInputStream()) {
            return jsonMapper.readValue(input, type);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read " + path, e);
        } catch (JacksonException e) {
            throw new IllegalStateException(path + " is not valid: " + e.getOriginalMessage(), e);
        }
    }
}
