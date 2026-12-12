package com.jalanbukti.casework.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cases")
public class CaseEntity {

    @Id
    private UUID id;

    @Column(name = "case_number", nullable = false, unique = true, length = 30)
    private String caseNumber;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(name = "work_item_id", nullable = false)
    private UUID workItemId;

    @Column(name = "reporter_id", nullable = false)
    private UUID reporterId;

    @Column(name = "institution_id", nullable = false)
    private UUID institutionId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CaseStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", nullable = false, length = 30)
    private PublicationStatus publicationStatus;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private ClosureOutcome outcome;

    @Column(name = "closure_reason", columnDefinition = "TEXT")
    private String closureReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "closed_at")
    private Instant closedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    protected CaseEntity() {}

    public CaseEntity(
            UUID id,
            String caseNumber,
            UUID projectId,
            UUID workItemId,
            UUID reporterId,
            UUID institutionId,
            String title,
            String description) {
        this(id, caseNumber, projectId, workItemId, reporterId, institutionId, title, description, null, null);
    }

    public CaseEntity(
            UUID id,
            String caseNumber,
            UUID projectId,
            UUID workItemId,
            UUID reporterId,
            UUID institutionId,
            String title,
            String description,
            Double latitude,
            Double longitude) {
        this.id = id;
        this.caseNumber = caseNumber;
        this.projectId = projectId;
        this.workItemId = workItemId;
        this.reporterId = reporterId;
        this.institutionId = institutionId;
        this.title = title;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.status = CaseStatus.SCREENING;
        this.publicationStatus = PublicationStatus.PENDING;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void transitionTo(CaseStatus nextStatus) {
        CaseStateMachine.assertCanTransition(this.status, nextStatus);
        this.status = nextStatus;
        this.updatedAt = Instant.now();
    }

    public void closeCase(ClosureOutcome outcome, String closureReason) {
        CaseStateMachine.assertCanTransition(this.status, CaseStatus.CLOSED);
        this.status = CaseStatus.CLOSED;
        this.outcome = outcome;
        this.closureReason = closureReason;
        this.closedAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void setPublicationStatus(PublicationStatus publicationStatus) {
        this.publicationStatus = publicationStatus;
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getCaseNumber() { return caseNumber; }
    public UUID getProjectId() { return projectId; }
    public UUID getWorkItemId() { return workItemId; }
    public UUID getReporterId() { return reporterId; }
    public UUID getInstitutionId() { return institutionId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public CaseStatus getStatus() { return status; }
    public PublicationStatus getPublicationStatus() { return publicationStatus; }
    public ClosureOutcome getOutcome() { return outcome; }
    public String getClosureReason() { return closureReason; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public Instant getClosedAt() { return closedAt; }
    public Long getVersion() { return version; }
}