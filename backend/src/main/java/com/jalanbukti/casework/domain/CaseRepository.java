package com.jalanbukti.casework.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CaseRepository extends JpaRepository<CaseEntity, UUID> {
    List<CaseEntity> findAllByReporterIdOrderByCreatedAtDesc(UUID reporterId);
    List<CaseEntity> findAllByInstitutionIdOrderByUpdatedAtDesc(UUID institutionId);
    List<CaseEntity> findAllByOrderByCreatedAtDesc();
}