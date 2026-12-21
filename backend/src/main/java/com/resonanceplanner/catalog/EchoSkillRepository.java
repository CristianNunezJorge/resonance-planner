package com.resonanceplanner.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

/** Texts of the echo skills; the startup loader replaces them all (D39, D145). */
public interface EchoSkillRepository extends JpaRepository<EchoSkill, Long> {}
