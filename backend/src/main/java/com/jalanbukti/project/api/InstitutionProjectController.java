package com.jalanbukti.project.api;

import com.jalanbukti.project.api.ProjectDtos.ProjectDetailResponse;
import com.jalanbukti.project.api.ProjectDtos.ProjectSummary;
import com.jalanbukti.project.api.ProjectDtos.WorkItemSummary;
import com.jalanbukti.project.domain.InstitutionFund;
import com.jalanbukti.project.domain.InstitutionFundRepository;
import com.jalanbukti.project.domain.Project;
import com.jalanbukti.project.domain.ProjectRepository;
import com.jalanbukti.project.domain.WorkItem;
import com.jalanbukti.project.domain.WorkItemRepository;
import com.jalanbukti.casework.domain.CaseRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.shared.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Year;
import java.util.List;
import java.util.UUID;

/**
 * Manajemen anggaran proyek infrastruktur oleh akun institusi. Institusi tidak
 * bisa menambah atau menghapus proyek (daftar proyek bersifat tetap); yang
 * bisa dilakukan institusi hanya: menetapkan dana tahunan (satu pool per
 * tahun anggaran) dan mengalokasikan sebagian dari pool itu ke tiap proyek.
 * Alokasi per proyek hanya bisa ditetapkan sekali (terkunci setelahnya) —
 * mencerminkan proses APBD yang ditetapkan di awal tahun.
 */
@RestController
@RequestMapping("/api/v1/institution/projects")
public class InstitutionProjectController {

    private final ProjectRepository projectRepository;
    private final WorkItemRepository workItemRepository;
    private final CaseRepository caseRepository;
    private final InstitutionFundRepository institutionFundRepository;

    public InstitutionProjectController(
            ProjectRepository projectRepository,
            WorkItemRepository workItemRepository,
            CaseRepository caseRepository,
            InstitutionFundRepository institutionFundRepository) {
        this.projectRepository = projectRepository;
        this.workItemRepository = workItemRepository;
        this.caseRepository = caseRepository;
        this.institutionFundRepository = institutionFundRepository;
    }

    public record FundInfoResponse(
            int fiscalYear,
            BigDecimal totalAmount,
            BigDecimal allocatedAmount,
            BigDecimal remainingAmount
    ) {}

    public record FundUpsertRequest(
            @NotNull @DecimalMin(value = "0", inclusive = true) BigDecimal totalAmount
    ) {}

    public record BudgetAllocationRequest(
            @NotNull @DecimalMin(value = "0", inclusive = true) BigDecimal amount
    ) {}

    public record WorkItemUpsertRequest(
            @NotBlank String code,
            @NotBlank String name,
            @NotBlank String description,
            String locationDescription,
            String plannedScope,
            int displayOrder
    ) {}

    // ------------------------------------------------------------ proyek

    @GetMapping
    public List<ProjectSummary> listAllProjects() {
        return projectRepository.findAll()
                .stream()
                .map(ProjectSummary::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ProjectDetailResponse getProjectForManagement(@PathVariable UUID id) {
        Project project = findProject(id);
        List<WorkItemSummary> workItems = workItemRepository
                .findAllByProjectIdOrderByDisplayOrderAsc(id)
                .stream()
                .map(WorkItemSummary::from)
                .toList();
        return new ProjectDetailResponse(ProjectSummary.from(project), workItems);
    }

    // ---------------------------------------------------------------- dana

    @GetMapping("/funds")
    public FundInfoResponse getFundInfo(@AuthenticationPrincipal AuthenticatedUser inst) {
        return buildFundInfo(inst.id());
    }

    @PutMapping("/funds")
    @Transactional
    public FundInfoResponse upsertFund(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @Valid @RequestBody FundUpsertRequest req) {
        int fiscalYear = Year.now().getValue();
        InstitutionFund fund = institutionFundRepository
                .findByInstitutionIdAndFiscalYear(inst.id(), fiscalYear)
                .orElse(null);

        BigDecimal alreadyAllocated = sumLockedBudgets();
        if (req.totalAmount().compareTo(alreadyAllocated) < 0) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "FUND_BELOW_ALLOCATED",
                    "Dana tahunan tidak boleh kurang dari total yang sudah dialokasikan dan dikunci ke proyek (Rp "
                            + alreadyAllocated.toPlainString() + ")."
            );
        }

        if (fund == null) {
            fund = new InstitutionFund(inst.id(), fiscalYear, req.totalAmount());
        } else {
            fund.updateTotalAmount(req.totalAmount());
        }
        institutionFundRepository.save(fund);
        return buildFundInfo(inst.id());
    }

    @PutMapping("/{id}/budget-allocation")
    @Transactional
    public ProjectSummary allocateBudget(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @PathVariable UUID id,
            @Valid @RequestBody BudgetAllocationRequest req) {
        Project project = findProject(id);
        if (project.isBudgetLocked()) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "BUDGET_ALREADY_LOCKED",
                    "Alokasi anggaran proyek ini sudah ditetapkan dan tidak dapat diubah lagi."
            );
        }

        int fiscalYear = Year.now().getValue();
        InstitutionFund fund = institutionFundRepository
                .findByInstitutionIdAndFiscalYear(inst.id(), fiscalYear)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.CONFLICT,
                        "FUND_NOT_SET",
                        "Tetapkan dana tahunan terlebih dahulu sebelum mengalokasikan anggaran ke proyek."
                ));

        BigDecimal alreadyAllocated = sumLockedBudgets();
        BigDecimal remaining = fund.getTotalAmount().subtract(alreadyAllocated);
        if (req.amount().compareTo(remaining) > 0) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "FUND_INSUFFICIENT",
                    "Alokasi melebihi sisa dana tahunan (sisa: Rp " + remaining.toPlainString() + ")."
            );
        }

        project.lockBudgetAllocation(req.amount());
        projectRepository.save(project);
        return ProjectSummary.from(project);
    }

    private FundInfoResponse buildFundInfo(UUID institutionId) {
        int fiscalYear = Year.now().getValue();
        BigDecimal totalAmount = institutionFundRepository
                .findByInstitutionIdAndFiscalYear(institutionId, fiscalYear)
                .map(InstitutionFund::getTotalAmount)
                .orElse(BigDecimal.ZERO);
        BigDecimal allocatedAmount = sumLockedBudgets();
        BigDecimal remainingAmount = totalAmount.subtract(allocatedAmount);
        return new FundInfoResponse(fiscalYear, totalAmount, allocatedAmount, remainingAmount);
    }

    private BigDecimal sumLockedBudgets() {
        return projectRepository.findAll().stream()
                .filter(Project::isBudgetLocked)
                .map(Project::getBudget)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // ------------------------------------------------------- item pekerjaan

    @PostMapping("/{id}/work-items")
    @Transactional
    public WorkItemSummary createWorkItem(@PathVariable UUID id, @Valid @RequestBody WorkItemUpsertRequest req) {
        findProject(id);
        WorkItem item = new WorkItem(
                UUID.randomUUID(),
                id,
                req.code().trim(),
                req.name().trim(),
                req.description().trim(),
                blankToNull(req.locationDescription()),
                blankToNull(req.plannedScope()),
                req.displayOrder()
        );
        try {
            workItemRepository.saveAndFlush(item);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "WORK_ITEM_CODE_TAKEN",
                    "Kode item pekerjaan \"" + req.code().trim() + "\" sudah digunakan pada proyek ini."
            );
        }
        return WorkItemSummary.from(item);
    }

    @PutMapping("/{id}/work-items/{workItemId}")
    @Transactional
    public WorkItemSummary updateWorkItem(
            @PathVariable UUID id,
            @PathVariable UUID workItemId,
            @Valid @RequestBody WorkItemUpsertRequest req) {
        WorkItem item = findWorkItem(id, workItemId);
        item.update(
                req.code().trim(),
                req.name().trim(),
                req.description().trim(),
                blankToNull(req.locationDescription()),
                blankToNull(req.plannedScope()),
                req.displayOrder()
        );
        try {
            workItemRepository.saveAndFlush(item);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "WORK_ITEM_CODE_TAKEN",
                    "Kode item pekerjaan \"" + req.code().trim() + "\" sudah digunakan pada proyek ini."
            );
        }
        return WorkItemSummary.from(item);
    }

    @DeleteMapping("/{id}/work-items/{workItemId}")
    @Transactional
    public ResponseEntity<Void> deleteWorkItem(@PathVariable UUID id, @PathVariable UUID workItemId) {
        WorkItem item = findWorkItem(id, workItemId);
        long caseCount = caseRepository.countByWorkItemId(workItemId);
        if (caseCount > 0) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "WORK_ITEM_HAS_CASES",
                    "Item pekerjaan masih memiliki " + caseCount + " kasus terkait dan tidak dapat dihapus."
            );
        }
        workItemRepository.delete(item);
        return ResponseEntity.noContent().build();
    }

    // -------------------------------------------------------------- helpers

    private Project findProject(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "PROJECT_NOT_FOUND", "Proyek tidak ditemukan."
                ));
    }

    private WorkItem findWorkItem(UUID projectId, UUID workItemId) {
        WorkItem item = workItemRepository.findById(workItemId)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "WORK_ITEM_NOT_FOUND", "Item pekerjaan tidak ditemukan."
                ));
        if (!item.getProjectId().equals(projectId)) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "WORK_ITEM_PROJECT_MISMATCH",
                    "Item pekerjaan tidak termasuk dalam proyek yang dipilih."
            );
        }
        return item;
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
