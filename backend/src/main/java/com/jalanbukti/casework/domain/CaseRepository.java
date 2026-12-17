package com.jalanbukti.casework.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface CaseRepository extends JpaRepository<CaseEntity, UUID> {
    List<CaseEntity> findAllByReporterIdOrderByCreatedAtDesc(UUID reporterId);
    List<CaseEntity> findAllByInstitutionIdOrderByUpdatedAtDesc(UUID institutionId);
    List<CaseEntity> findAllByInstitutionIdAndStatusInOrderByUpdatedAtDesc(
            UUID institutionId, Collection<CaseStatus> statuses);
    List<CaseEntity> findAllByOrderByCreatedAtDesc();
    List<CaseEntity> findAllByProjectId(UUID projectId);
    long countByWorkItemId(UUID workItemId);
    long countByProjectId(UUID projectId);
    long countByProjectIdAndPublicationStatus(UUID projectId, PublicationStatus publicationStatus);
}