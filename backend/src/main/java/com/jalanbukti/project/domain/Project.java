package com.jalanbukti.project.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    private UUID id;

    @Column(name = "project_code", nullable = false, unique = true, length = 50)
    private String projectCode;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String location;

    @Column(name = "funding_source", nullable = false, length = 150)
    private String fundingSource;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal budget;

    @Column(name = "contract_value", nullable = false, precision = 18, scale = 2)
    private BigDecimal contractValue;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "publication_status", nullable = false, length = 30)
    private String publicationStatus;

    @Column(name = "data_origin", nullable = false, length = 40)
    private String dataOrigin;

    @Column(name = "source_reference", columnDefinition = "TEXT")
    private String sourceReference;

    @Column(name = "verification_note", columnDefinition = "TEXT")
    private String verificationNote;

    @Column(name = "budget_locked", nullable = false)
    private boolean budgetLocked;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Project() {}

    public Project(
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
            String verificationNote) {
        this.id = id;
        this.projectCode = projectCode;
        this.name = name;
        this.description = description;
        this.location = location;
        this.fundingSource = fundingSource;
        this.budget = budget;
        this.contractValue = contractValue;
        this.startDate = startDate;
        this.endDate = endDate;
        this.publicationStatus = publicationStatus;
        this.dataOrigin = dataOrigin;
        this.sourceReference = sourceReference;
        this.verificationNote = verificationNote;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void update(
            String name,
            String description,
            String location,
            String fundingSource,
            BigDecimal budget,
            BigDecimal contractValue,
            LocalDate startDate,
            LocalDate endDate,
            String publicationStatus,
            String sourceReference,
            String verificationNote) {
        this.name = name;
        this.description = description;
        this.location = location;
        this.fundingSource = fundingSource;
        this.budget = budget;
        this.contractValue = contractValue;
        this.startDate = startDate;
        this.endDate = endDate;
        this.publicationStatus = publicationStatus;
        this.sourceReference = sourceReference;
        this.verificationNote = verificationNote;
        this.updatedAt = Instant.now();
    }

    /**
     * Mengunci alokasi anggaran proyek secara permanen. Hanya boleh dipanggil
     * sekali (dicek oleh pemanggil / controller) — sesuai aturan bahwa
     * alokasi dana per proyek ditetapkan sekali di awal tahun dan tidak bisa
     * diubah lagi setelahnya.
     */
    public void lockBudgetAllocation(BigDecimal amount) {
        this.budget = amount;
        this.budgetLocked = true;
        this.updatedAt = Instant.now();
    }

    public boolean isBudgetLocked() { return budgetLocked; }

    public UUID getId() { return id; }
    public String getProjectCode() { return projectCode; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getLocation() { return location; }
    public String getFundingSource() { return fundingSource; }
    public BigDecimal getBudget() { return budget; }
    public BigDecimal getContractValue() { return contractValue; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public String getPublicationStatus() { return publicationStatus; }
    public String getDataOrigin() { return dataOrigin; }
    public String getSourceReference() { return sourceReference; }
    public String getVerificationNote() { return verificationNote; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}