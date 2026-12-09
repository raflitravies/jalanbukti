package com.jalanbukti.project.api;

import com.jalanbukti.project.domain.Project;
import com.jalanbukti.project.domain.WorkItem;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public final class ProjectDtos {

    private ProjectDtos() {}

    public record WorkItemSummary(
            UUID id,
            UUID projectId,
            String code,
            String name,
            String description,
            String locationDescription,
            String plannedScope,
            int displayOrder
    ) {
        public static WorkItemSummary from(WorkItem item) {
            return new WorkItemSummary(
                    item.getId(),
                    item.getProjectId(),
                    item.getCode(),
                    item.getName(),
                    item.getDescription(),
                    item.getLocationDescription(),
                    item.getPlannedScope(),
                    item.getDisplayOrder()
            );
        }
    }

    public record ProjectSummary(
            UUID id,
            String projectCode,
            String name,
            String description,
            String location,
            String fundingSource,
            BigDecimal budget,
            BigDecimal contractValue,
            LocalDate startDate,
            LocalDate endDate,
            String dataOrigin,
            String sourceReference,
            String verificationNote
    ) {
        public static ProjectSummary from(Project p) {
            return new ProjectSummary(
                    p.getId(),
                    p.getProjectCode(),
                    p.getName(),
                    p.getDescription(),
                    p.getLocation(),
                    p.getFundingSource(),
                    p.getBudget(),
                    p.getContractValue(),
                    p.getStartDate(),
                    p.getEndDate(),
                    p.getDataOrigin(),
                    p.getSourceReference(),
                    p.getVerificationNote()
            );
        }
    }

    public record ProjectDetailResponse(
            ProjectSummary project,
            List<WorkItemSummary> workItems
    ) {}

    public record WorkItemDetailResponse(
            WorkItemSummary workItem,
            ProjectSummary project
    ) {}
}