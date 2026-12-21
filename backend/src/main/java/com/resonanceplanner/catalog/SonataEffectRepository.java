package com.resonanceplanner.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

/** Effects of the sonata sets; the startup loader replaces them all (D39, D145). */
public interface SonataEffectRepository extends JpaRepository<SonataEffect, Long> {}
