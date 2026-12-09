package com.jalanbukti.project.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<Project, UUID> {
    List<Project> findAllByPublicationStatusOrderByCreatedAtDesc(String publicationStatus);
    Optional<Project> findByIdAndPublicationStatus(UUID id, String publicationStatus);
}