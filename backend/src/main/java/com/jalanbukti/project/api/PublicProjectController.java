package com.jalanbukti.project.api;

import com.jalanbukti.project.api.ProjectDtos.ProjectDetailResponse;
import com.jalanbukti.project.api.ProjectDtos.ProjectSummary;
import com.jalanbukti.project.api.ProjectDtos.WorkItemDetailResponse;
import com.jalanbukti.project.api.ProjectDtos.WorkItemSummary;
import com.jalanbukti.project.domain.Project;
import com.jalanbukti.project.domain.ProjectRepository;
import com.jalanbukti.project.domain.WorkItem;
import com.jalanbukti.project.domain.WorkItemRepository;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class PublicProjectController {

    private static final String APPROVED = "APPROVED";

    private final ProjectRepository projectRepository;
    private final WorkItemRepository workItemRepository;

    public PublicProjectController(
            ProjectRepository projectRepository,
            WorkItemRepository workItemRepository) {
        this.projectRepository = projectRepository;
        this.workItemRepository = workItemRepository;
    }

    @GetMapping("/projects")
    public List<ProjectSummary> listPublishedProjects() {
        return projectRepository.findAllByPublicationStatusOrderByCreatedAtDesc(APPROVED)
                .stream()
                .map(ProjectSummary::from)
                .toList();
    }

    @GetMapping("/projects/{id}")
    public ProjectDetailResponse getPublishedProject(@PathVariable UUID id) {
        Project project = projectRepository.findByIdAndPublicationStatus(id, APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek tidak ditemukan atau belum dipublikasikan."
                ));

        List<WorkItemSummary> workItems = workItemRepository
                .findAllByProjectIdOrderByDisplayOrderAsc(project.getId())
                .stream()
                .map(WorkItemSummary::from)
                .toList();

        return new ProjectDetailResponse(ProjectSummary.from(project), workItems);
    }

    @GetMapping("/projects/{id}/work-items")
    public List<WorkItemSummary> listProjectWorkItems(@PathVariable UUID id) {
        Project project = projectRepository.findByIdAndPublicationStatus(id, APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek tidak ditemukan atau belum dipublikasikan."
                ));

        return workItemRepository.findAllByProjectIdOrderByDisplayOrderAsc(project.getId())
                .stream()
                .map(WorkItemSummary::from)
                .toList();
    }

    @GetMapping("/work-items/{id}")
    public WorkItemDetailResponse getWorkItemDetail(@PathVariable UUID id) {
        WorkItem workItem = workItemRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "WORK_ITEM_NOT_FOUND",
                        "Item pekerjaan tidak ditemukan."
                ));

        Project project = projectRepository.findByIdAndPublicationStatus(workItem.getProjectId(), APPROVED)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND,
                        "PROJECT_NOT_FOUND",
                        "Proyek terkait belum dipublikasikan."
                ));

        return new WorkItemDetailResponse(
                WorkItemSummary.from(workItem),
                ProjectSummary.from(project)
        );
    }
}