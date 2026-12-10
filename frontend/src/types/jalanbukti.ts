export type Role = "CITIZEN" | "REVIEWER" | "INSTITUTION" | "ADMIN";

export type CaseStatus =
    | "SCREENING"
    | "NEEDS_INFO"
    | "WAITING_INSTITUTION"
    | "IN_REVIEW"
    | "CORRECTION"
    | "CLOSED";

export type PublicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ClosureOutcome =
    | "RESOLVED_WITH_EVIDENCE"
    | "RESOLVED_WITH_LIMITATIONS"
    | "INSUFFICIENT_EVIDENCE";

export interface UserResponse {
    id: string;
    name: string;
    email: string;
    role: Role;
    simulated: boolean;
}

export interface ProjectSummary {
    id: string;
    projectCode: string;
    name: string;
    description: string;
    location: string;
    fundingSource: string;
    budget: number;
    contractValue: number;
    startDate: string;
    endDate: string;
    dataOrigin: string;
    sourceReference: string;
    verificationNote: string;
}

export interface WorkItemSummary {
    id: string;
    projectId: string;
    code: string;
    name: string;
    description: string;
    locationDescription: string;
    plannedScope: string;
    displayOrder: number;
}

export interface ProjectDetailResponse {
    project: ProjectSummary;
    workItems: WorkItemSummary[];
}

export interface WorkItemDetailResponse {
    workItem: WorkItemSummary;
    project: ProjectSummary;
}

export interface PublicCaseSummary {
    id: string;
    caseNumber: string;
    projectId: string;
    workItemId: string;
    workItemCode: string;
    workItemName: string;
    title: string;
    description: string;
    status: CaseStatus;
    outcome: ClosureOutcome | null;
    createdAt: string;
    closedAt: string | null;
    dataLabel: string;
}

export interface PublicTimelineEvent {
    id: string;
    eventType: string;
    description: string;
    previousStatus: string | null;
    newStatus: string | null;
    actorRole: string;
    createdAt: string;
}

export interface PublicEvidenceItem {
    id: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    checksum: string;
    evidenceSource: string;
    description: string | null;
    submittedAt: string;
}

export interface PublicInstitutionResponseItem {
    id: string;
    responseText: string;
    submittedAt: string;
    dataLabel: string;
}

export interface PublicResolutionItem {
    id: string;
    description: string;
    followUpEvidenceId: string | null;
    submittedAt: string;
    reviewedAt: string | null;
    dataLabel: string;
}

export interface PublicCaseDetailResponse {
    caseInfo: PublicCaseSummary;
    closureReason: string | null;
    evidences: PublicEvidenceItem[];
    institutionResponses: PublicInstitutionResponseItem[];
    resolutions: PublicResolutionItem[];
    timeline: PublicTimelineEvent[];
}

export interface CaseSummaryDto {
    id: string;
    caseNumber: string;
    projectId: string;
    workItemId: string;
    title: string;
    description: string;
    status: CaseStatus;
    publicationStatus: PublicationStatus;
    outcome: ClosureOutcome | null;
    closureReason: string | null;
    createdAt: string;
    updatedAt: string;
    closedAt: string | null;
}

export interface InfoRequestDto {
    id: string;
    requestText: string;
    responseText: string | null;
    status: "PENDING" | "ANSWERED";
    requestedAt: string;
    respondedAt: string | null;
}

export interface CaseEventDto {
    id: string;
    caseId: string;
    actorId: string;
    eventType: string;
    description: string;
    previousStatus: string | null;
    newStatus: string | null;
    visibility: "PRIVATE" | "PUBLIC";
    createdAt: string;
}

export interface EvidenceDto {
    id: string;
    caseId: string;
    submittedBy: string;
    fileName: string;
    storedFileName: string;
    fileType: string;
    fileSize: number;
    checksum: string;
    evidenceSource: string;
    reviewStatus: string;
    visibility: "PRIVATE" | "PUBLIC";
    publicationStatus: PublicationStatus;
    description: string | null;
    submittedAt: string;
}

export interface ReviewDto {
    id: string;
    caseId: string;
    reviewerId: string;
    assessment: string;
    findings: string;
    recommendation: string | null;
    createdAt: string;
}

export interface InstitutionResponseDto {
    id: string;
    caseId: string;
    institutionUserId: string;
    responseText: string;
    visibility: string;
    publicationStatus: PublicationStatus;
    submittedAt: string;
}

export interface ResolutionDto {
    id: string;
    caseId: string;
    institutionUserId: string;
    description: string;
    followUpEvidenceId: string | null;
    visibility: string;
    publicationStatus: PublicationStatus;
    submittedAt: string;
    reviewedAt: string | null;
}

export interface FullCaseWorkspaceResponse {
    caseInfo: CaseSummaryDto;
    evidences: EvidenceDto[];
    informationRequests: { request: InfoRequestDto }[];
    institutionResponses: InstitutionResponseDto[];
    reviews: ReviewDto[];
    resolutions: ResolutionDto[];
    events: CaseEventDto[];
}