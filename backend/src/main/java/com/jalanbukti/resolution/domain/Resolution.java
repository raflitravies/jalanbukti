package com.jalanbukti.resolution.domain;

import com.jalanbukti.casework.domain.PublicationStatus;
import com.jalanbukti.casework.domain.Visibility;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "resolutions")
public class Resolution {

    @Id
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "institution_user_id", nullable = false)
    private UUID institutionUserId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "follow_up_evidence_id")
    private UUID followUpEvidenceId;

    @Column(name = "actual_cost", precision = 18, scale = 2)
    private BigDecimal actualCost;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Visibility visibility;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", nullable = false, length = 30)
    private PublicationStatus publicationStatus;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    protected Resolution() {}

    public Resolution(UUID caseId, UUID institutionUserId, String description, UUID followUpEvidenceId, BigDecimal actualCost) {
        this.id = UUID.randomUUID();
        this.caseId = caseId;
        this.institutionUserId = institutionUserId;
        this.description = description;
        this.followUpEvidenceId = followUpEvidenceId;
        this.actualCost = actualCost;
        this.visibility = Visibility.PRIVATE;
        this.publicationStatus = PublicationStatus.PENDING;
        this.submittedAt = Instant.now();
    }

    public void decidePublication(PublicationStatus decision) {
        this.publicationStatus = decision;
        this.visibility = (decision == PublicationStatus.APPROVED) ? Visibility.PUBLIC : Visibility.PRIVATE;
        this.reviewedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getInstitutionUserId() { return institutionUserId; }
    public String getDescription() { return description; }
    public UUID getFollowUpEvidenceId() { return followUpEvidenceId; }
    public BigDecimal getActualCost() { return actualCost; }
    public Visibility getVisibility() { return visibility; }
    public PublicationStatus getPublicationStatus() { return publicationStatus; }
    public Instant getSubmittedAt() { return submittedAt; }
    public Instant getReviewedAt() { return reviewedAt; }
}