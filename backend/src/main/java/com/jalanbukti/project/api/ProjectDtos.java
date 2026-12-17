package com.jalanbukti.project.api;

import com.jalanbukti.project.domain.Project;
import com.jalanbukti.project.domain.WorkItem;

import java.math.BigDecimal;
import java.time.Instant;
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
            String publicationStatus,
            String dataOrigin,
            String sourceReference,
            String verificationNote,
            boolean budgetLocked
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
                    p.getPublicationStatus(),
                    p.getDataOrigin(),
                    p.getSourceReference(),
                    p.getVerificationNote(),
                    p.isBudgetLocked()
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

    /**
     * Rincian satu pengeluaran realisasi anggaran: biaya yang diinput
     * institusi saat mengonfirmasi penyelesaian perbaikan suatu laporan,
     * yang sudah disetujui publikasinya oleh reviewer.
     */
    public record FundReportEntry(
            String caseNumber,
            String caseTitle,
            Instant submittedAt,
            BigDecimal actualCost
    ) {}

    public record ProjectFundReport(
            BigDecimal budget,
            BigDecimal totalSpent,
            BigDecimal remaining,
            List<FundReportEntry> entries
    ) {}
}