package com.jalanbukti.review.domain;

import com.jalanbukti.casework.domain.PublicationStatus;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "publication_decisions")
public class PublicationDecision {

    @Id
    private UUID id;

    @Column(name = "reviewer_id", nullable = false)
    private UUID reviewerId;

    @Column(name = "target_type", nullable = false, length = 30)
    private String targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PublicationStatus decision;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected PublicationDecision() {}

    public PublicationDecision(UUID reviewerId, String targetType, UUID targetId, PublicationStatus decision, String reason) {
        this.id = UUID.randomUUID();
        this.reviewerId = reviewerId;
        this.targetType = targetType;
        this.targetId = targetId;
        this.decision = decision;
        this.reason = reason;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getReviewerId() { return reviewerId; }
    public String getTargetType() { return targetType; }
    public UUID getTargetId() { return targetId; }
    public PublicationStatus getDecision() { return decision; }
    public String getReason() { return reason; }
    public Instant getCreatedAt() { return createdAt; }
}