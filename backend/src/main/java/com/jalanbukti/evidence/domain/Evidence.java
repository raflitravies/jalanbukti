package com.jalanbukti.evidence.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.jalanbukti.casework.domain.PublicationStatus;
import com.jalanbukti.casework.domain.Visibility;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "evidences")
public class Evidence {

    @Id
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "submitted_by", nullable = false)
    private UUID submittedBy;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "stored_file_name", nullable = false)
    private String storedFileName;

    @Column(name = "file_type", nullable = false, length = 100)
    private String fileType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(name = "storage_bucket", nullable = false, length = 120)
    private String storageBucket;

    @Column(name = "storage_path", nullable = false, length = 500)
    private String storagePath;

    @Column(nullable = false, length = 128)
    private String checksum;

    @Column(name = "evidence_source", nullable = false, length = 40)
    private String evidenceSource;

    @Column(name = "review_status", nullable = false, length = 30)
    private String reviewStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Visibility visibility;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", nullable = false, length = 30)
    private PublicationStatus publicationStatus;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt;

    protected Evidence() {}

    public Evidence(
            UUID id,
            UUID caseId,
            UUID submittedBy,
            String fileName,
            String storedFileName,
            String fileType,
            long fileSize,
            String storageBucket,
            String storagePath,
            String checksum,
            String evidenceSource,
            String description) {
        this.id = id;
        this.caseId = caseId;
        this.submittedBy = submittedBy;
        this.fileName = fileName;
        this.storedFileName = storedFileName;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.storageBucket = storageBucket;
        this.storagePath = storagePath;
        this.checksum = checksum;
        this.evidenceSource = evidenceSource;
        this.reviewStatus = "PENDING";
        this.visibility = Visibility.PRIVATE;
        this.publicationStatus = PublicationStatus.PENDING;
        this.description = description;
        this.submittedAt = Instant.now();
    }

    public void decidePublication(PublicationStatus decision) {
        this.publicationStatus = decision;
        this.reviewStatus = decision.name();
        this.visibility = (decision == PublicationStatus.APPROVED) ? Visibility.PUBLIC : Visibility.PRIVATE;
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getSubmittedBy() { return submittedBy; }
    public String getFileName() { return fileName; }
    @JsonIgnore public String getStoredFileName() { return storedFileName; }
    public String getFileType() { return fileType; }
    public long getFileSize() { return fileSize; }
    @JsonIgnore public String getStorageBucket() { return storageBucket; }
    @JsonIgnore public String getStoragePath() { return storagePath; }
    public String getChecksum() { return checksum; }
    public String getEvidenceSource() { return evidenceSource; }
    public String getReviewStatus() { return reviewStatus; }
    public Visibility getVisibility() { return visibility; }
    public PublicationStatus getPublicationStatus() { return publicationStatus; }
    public String getDescription() { return description; }
    public Instant getSubmittedAt() { return submittedAt; }
}