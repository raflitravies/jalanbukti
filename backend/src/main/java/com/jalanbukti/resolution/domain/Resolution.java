package com.jalanbukti.resolution.domain;

import jakarta.persistence.*;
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

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    protected Resolution() {}

    public Resolution(UUID caseId, UUID institutionUserId, String description, UUID followUpEvidenceId) {
        this.id = UUID.randomUUID();
        this.caseId = caseId;
        this.institutionUserId = institutionUserId;
        this.description = description;
        this.followUpEvidenceId = followUpEvidenceId;
        this.submittedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getInstitutionUserId() { return institutionUserId; }
    public String getDescription() { return description; }
    public UUID getFollowUpEvidenceId() { return followUpEvidenceId; }
    public Instant getSubmittedAt() { return submittedAt; }
    public Instant getReviewedAt() { return reviewedAt; }
}