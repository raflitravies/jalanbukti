package com.jalanbukti.resolution.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface InstitutionResponseRepository extends JpaRepository<InstitutionResponse, UUID> {
    List<InstitutionResponse> findAllByCaseIdOrderBySubmittedAtAsc(UUID caseId);
}