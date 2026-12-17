package com.jalanbukti.project.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Dana tahunan (pool anggaran) milik satu institusi untuk satu tahun anggaran.
 * Alokasi anggaran tiap proyek (Project.budget) ditarik dari pool ini; lihat
 * InstitutionProjectController untuk validasi terhadap sisa pool saat alokasi
 * dikunci.
 */
@Entity
@Table(name = "institution_funds")
public class InstitutionFund {

    @Id
    private UUID id;

    @Column(name = "institution_id", nullable = false)
    private UUID institutionId;

    @Column(name = "fiscal_year", nullable = false)
    private int fiscalYear;

    @Column(name = "total_amount", nullable = false, precision = 18, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected InstitutionFund() {}

    public InstitutionFund(UUID institutionId, int fiscalYear, BigDecimal totalAmount) {
        this.id = UUID.randomUUID();
        this.institutionId = institutionId;
        this.fiscalYear = fiscalYear;
        this.totalAmount = totalAmount;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void updateTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getInstitutionId() { return institutionId; }
    public int getFiscalYear() { return fiscalYear; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
