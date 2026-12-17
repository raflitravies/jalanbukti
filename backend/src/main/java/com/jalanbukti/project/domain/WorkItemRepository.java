package com.jalanbukti.project.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface WorkItemRepository extends JpaRepository<WorkItem, UUID> {
    List<WorkItem> findAllByProjectIdOrderByDisplayOrderAsc(UUID projectId);
    long countByProjectId(UUID projectId);
}