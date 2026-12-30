package com.resonanceplanner.catalog;

import com.resonanceplanner.common.data.DataFileReader;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.core.type.TypeReference;

/** Reads the rules of the game once at startup; the application stops if a file is missing or invalid (D33). */
@Configuration(proxyBeanMethods = false)
public class GameRulesConfig {

    @Bean
    public GameRules gameRules(DataFileReader dataFileReader) {
        return read(dataFileReader, "game-rules.json", new TypeReference<GameRules>() {});
    }

    @Bean
    public EchoStatRules echoStatRules(DataFileReader dataFileReader) {
        return read(dataFileReader, "echo-stats.json", new TypeReference<EchoStatRules>() {});
    }

    @Bean
    public FixedBonuses fixedBonuses(DataFileReader dataFileReader) {
        return read(dataFileReader, "fixed-bonuses.json", new TypeReference<FixedBonuses>() {});
    }

    @Bean
    public SkillDamage skillDamage(DataFileReader dataFileReader) {
        return read(dataFileReader, "skill-damage.json", new TypeReference<SkillDamage>() {});
    }

    @Bean
    public ConditionalEffects conditionalEffects(DataFileReader dataFileReader) {
        return read(dataFileReader, "conditional-effects.json", new TypeReference<ConditionalEffects>() {});
    }

    @Bean
    public EchoDamage echoDamage(DataFileReader dataFileReader) {
        return read(dataFileReader, "echo-damage.json", new TypeReference<EchoDamage>() {});
    }

    private static <T> T read(DataFileReader dataFileReader, String fileName, TypeReference<T> type) {
        T rules = dataFileReader.read(fileName, type);
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            Set<ConstraintViolation<T>> violations = factory.getValidator().validate(rules);
            if (!violations.isEmpty()) {
                String problems = violations.stream()
                        .map(violation -> violation.getPropertyPath() + " " + violation.getMessage())
                        .collect(Collectors.joining(", "));
                throw new IllegalStateException(fileName + " is not valid: " + problems);
            }
        }
        return rules;
    }
}
