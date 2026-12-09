package com.jalanbukti.casework.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "information_requests")
public class InformationRequest {

    @Id
    private UUID id;

    @Column(name = "case_id", nullable = false)
    private UUID caseId;

    @Column(name = "requested_by", nullable = false)
    private UUID requestedBy;

    @Column(name = "request_text", nullable = false, columnDefinition = "TEXT")
    private String requestText;

    @Column(name = "response_text", columnDefinition = "TEXT")
    private String responseText;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private Instant requestedAt;

    @Column(name = "responded_at")
    private Instant respondedAt;

    protected InformationRequest() {}

    public InformationRequest(UUID caseId, UUID requestedBy, String requestText) {
        this.id = UUID.randomUUID();
        this.caseId = caseId;
        this.requestedBy = requestedBy;
        this.requestText = requestText;
        this.status = "PENDING";
        this.requestedAt = Instant.now();
    }

    public void answer(String responseText) {
        this.responseText = responseText;
        this.status = "ANSWERED";
        this.respondedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getCaseId() { return caseId; }
    public UUID getRequestedBy() { return requestedBy; }
    public String getRequestText() { return requestText; }
    public String getResponseText() { return responseText; }
    public String getStatus() { return status; }
    public Instant getRequestedAt() { return requestedAt; }
    public Instant getRespondedAt() { return respondedAt; }
}