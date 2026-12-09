package com.jalanbukti.casework.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InformationRequestRepository extends JpaRepository<InformationRequest, UUID> {
    List<InformationRequest> findAllByCaseIdOrderByRequestedAtAsc(UUID caseId);
    Optional<InformationRequest> findFirstByCaseIdAndStatusOrderByRequestedAtDesc(UUID caseId, String status);
}