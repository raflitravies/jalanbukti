package com.jalanbukti.review.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reviews")
public class Review {

    @Id
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "reviewer_id", nullable = false)
    private UUID reviewerId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String assessment;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String findings;

    @Column(columnDefinition = "TEXT")
    private String recommendation;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Review() {}

    public Review(UUID caseId, UUID reviewerId, String assessment, String findings, String recommendation) {
        this.id = UUID.randomUUID();
        this.caseId = caseId;
        this.reviewerId = reviewerId;
        this.assessment = assessment;
        this.findings = findings;
        this.recommendation = recommendation;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getReviewerId() { return reviewerId; }
    public String getAssessment() { return assessment; }
    public String getFindings() { return findings; }
    public String getRecommendation() { return recommendation; }
    public Instant getCreatedAt() { return createdAt; }
}