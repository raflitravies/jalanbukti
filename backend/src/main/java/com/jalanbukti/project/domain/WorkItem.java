package com.jalanbukti.project.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "work_items")
public class WorkItem {

    @Id
    private UUID id;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(nullable = false, length = 30)
    private String code;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "location_description")
    private String locationDescription;

    @Column(name = "planned_scope", columnDefinition = "TEXT")
    private String plannedScope;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected WorkItem() {}

    public WorkItem(
            UUID id,
            UUID projectId,
            String code,
            String name,
            String description,
            String locationDescription,
            String plannedScope,
            int displayOrder) {
        this.id = id;
        this.projectId = projectId;
        this.code = code;
        this.name = name;
        this.description = description;
        this.locationDescription = locationDescription;
        this.plannedScope = plannedScope;
        this.displayOrder = displayOrder;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void update(
            String code,
            String name,
            String description,
            String locationDescription,
            String plannedScope,
            int displayOrder) {
        this.code = code;
        this.name = name;
        this.description = description;
        this.locationDescription = locationDescription;
        this.plannedScope = plannedScope;
        this.displayOrder = displayOrder;
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getProjectId() { return projectId; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getLocationDescription() { return locationDescription; }
    public String getPlannedScope() { return plannedScope; }
    public int getDisplayOrder() { return displayOrder; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}