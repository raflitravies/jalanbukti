package com.jalanbukti.casework.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "case_events")
public class CaseEvent {

    @Id
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "actor_id", nullable = false)
    private UUID actorId;

    @Column(name = "event_type", nullable = false, length = 50)
    private String eventType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "previous_status", length = 30)
    private String previousStatus;

    @Column(name = "new_status", length = 30)
    private String newStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Visibility visibility;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CaseEvent() {}

    public CaseEvent(
            UUID caseId,
            UUID actorId,
            String eventType,
            String description,
            CaseStatus previousStatus,
            CaseStatus newStatus,
            Visibility visibility) {
        this.id = UUID.randomUUID();
        this.caseId = caseId;
        this.actorId = actorId;
        this.eventType = eventType;
        this.description = description;
        this.previousStatus = previousStatus != null ? previousStatus.name() : null;
        this.newStatus = newStatus != null ? newStatus.name() : null;
        this.visibility = visibility;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getActorId() { return actorId; }
    public String getEventType() { return eventType; }
    public String getDescription() { return description; }
    public String getPreviousStatus() { return previousStatus; }
    public String getNewStatus() { return newStatus; }
    public Visibility getVisibility() { return visibility; }
    public Instant getCreatedAt() { return createdAt; }
}