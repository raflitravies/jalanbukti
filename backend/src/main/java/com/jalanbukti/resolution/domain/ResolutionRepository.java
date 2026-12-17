package com.jalanbukti.resolution.domain;

import com.jalanbukti.casework.domain.PublicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ResolutionRepository extends JpaRepository<Resolution, UUID> {
    List<Resolution> findAllByCaseIdOrderBySubmittedAtAsc(UUID caseId);
    List<Resolution> findAllByCaseIdInAndPublicationStatusOrderBySubmittedAtDesc(
            Collection<UUID> caseIds, PublicationStatus publicationStatus);
}