package com.jalanbukti.project.api;

import com.jalanbukti.casework.domain.CaseEntity;
import com.jalanbukti.casework.domain.CaseRepository;
import com.jalanbukti.casework.domain.PublicationStatus;
import com.jalanbukti.project.api.ProjectDtos.FundReportEntry;
import com.jalanbukti.project.api.ProjectDtos.ProjectDetailResponse;
import com.jalanbukti.project.api.ProjectDtos.ProjectFundReport;
import com.jalanbukti.project.api.ProjectDtos.ProjectSummary;
import com.jalanbukti.project.api.ProjectDtos.WorkItemDetailResponse;
import com.jalanbukti.project.api.ProjectDtos.WorkItemSummary;
import com.jalanbukti.project.domain.Project;
import com.jalanbukti.project.domain.ProjectRepository;
import com.jalanbukti.project.domain.WorkItem;
import com.jalanbukti.project.domain.WorkItemRepository;
import com.jalanbukti.resolution.domain.Resolution;
import com.jalanbukti.resolution.domain.ResolutionRepository;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class PublicProjectController {

    private static final String APPROVED = "APPROVED";

    private final ProjectRepository projectRepository;
    private final WorkItemRepository workItemRepository;
    private final CaseRepository caseRepository;
    private final ResolutionRepository resolutionRepository;

    public PublicProjectController(
            ProjectRepository projectRepository,
            WorkItemRepository workItemRepository,
            CaseRepository caseRepository,
            ResolutionRepository resolutionRepository) {
        this.projectRepository = projectRepository;
        this.workItemRepository = workItemRepository;
        this.caseRepository = caseRepository;
        this.resolutionRepository = resolutionRepository;
    }

    @GetMapping("/projects")
    public List<ProjectSummary> listPublishedProjects() {
        return projectRepository.findAllByPublicationStatusOrderByCreatedAtDesc(APPROVED)
                .stream()
                .map(ProjectSummary::from)
                .toList();
    }

    @GetMapping("/projects/{id}")
    public ProjectDetailResponse getPublishedProject(@PathVariable UUID id) {
        Project project = projectRepository.findByIdAndPublicationStatus(id, APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek tidak ditemukan atau belum dipublikasikan."
                ));

        List<WorkItemSummary> workItems = workItemRepository
                .findAllByProjectIdOrderByDisplayOrderAsc(project.getId())
                .stream()
                .map(WorkItemSummary::from)
                .toList();

        return new ProjectDetailResponse(ProjectSummary.from(project), workItems);
    }

    @GetMapping("/projects/{id}/work-items")
    public List<WorkItemSummary> listProjectWorkItems(@PathVariable UUID id) {
        Project project = projectRepository.findByIdAndPublicationStatus(id, APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek tidak ditemukan atau belum dipublikasikan."
                ));

        return workItemRepository.findAllByProjectIdOrderByDisplayOrderAsc(project.getId())
                .stream()
                .map(WorkItemSummary::from)
                .toList();
    }

    @GetMapping("/work-items/{id}")
    public WorkItemDetailResponse getWorkItemDetail(@PathVariable UUID id) {
        WorkItem workItem = workItemRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "WORK_ITEM_NOT_FOUND",
                        "Item pekerjaan tidak ditemukan."
                ));

        Project project = projectRepository.findByIdAndPublicationStatus(workItem.getProjectId(), APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek terkait belum dipublikasikan."
                ));

        return new WorkItemDetailResponse(
                WorkItemSummary.from(workItem),
                ProjectSummary.from(project)
        );
    }

    /**
     * Laporan realisasi dana proyek: total anggaran yang dialokasikan, total
     * yang sudah dibelanjakan (dari resolusi/konfirmasi perbaikan yang sudah
     * disetujui publikasinya oleh reviewer), sisa dana, dan rincian tiap
     * pengeluaran per laporan warga yang sudah diperbaiki.
     */
    @GetMapping("/projects/{id}/fund-report")
    public ProjectFundReport getProjectFundReport(@PathVariable UUID id) {
        Project project = projectRepository.findByIdAndPublicationStatus(id, APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek tidak ditemukan atau belum dipublikasikan."
                ));

        List<CaseEntity> projectCases = caseRepository.findAllByProjectId(project.getId());
        Map<UUID, CaseEntity> casesById = projectCases.stream()
                .collect(java.util.stream.Collectors.toMap(CaseEntity::getId, c -> c));

        List<Resolution> approvedResolutions = resolutionRepository
                .findAllByCaseIdInAndPublicationStatusOrderBySubmittedAtDesc(
                        casesById.keySet(), PublicationStatus.APPROVED);

        List<FundReportEntry> entries = approvedResolutions.stream()
                .filter(r -> r.getActualCost() != null)
                .map(r -> {
                    CaseEntity c = casesById.get(r.getCaseId());
                    return new FundReportEntry(
                            c != null ? c.getCaseNumber() : null,
                            c != null ? c.getTitle() : null,
                            r.getSubmittedAt(),
                            r.getActualCost()
                    );
                })
                .toList();

        BigDecimal totalSpent = entries.stream()
                .map(FundReportEntry::actualCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remaining = project.getBudget().subtract(totalSpent);

        return new ProjectFundReport(project.getBudget(), totalSpent, remaining, entries);
    }
}