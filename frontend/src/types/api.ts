// Shared types mirroring the Spring Boot backend's DTOs (com.jalanbukti.*).
// Keep this file in sync with backend/src/main/java/com/jalanbukti/**/api/*Dtos.java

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

export type Visibility = "PUBLIC" | "PRIVATE";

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
  publicationStatus: string;
  dataOrigin: string;
  sourceReference: string;
  verificationNote: string;
  budgetLocked: boolean;
}

export interface InstitutionFundInfo {
  fiscalYear: number;
  totalAmount: number;
  allocatedAmount: number;
  remainingAmount: number;
}

export interface ProjectFundReportEntry {
  caseNumber: string;
  caseTitle: string;
  submittedAt: string;
  actualCost: number;
}

export interface ProjectFundReport {
  budget: number;
  totalSpent: number;
  remaining: number;
  entries: ProjectFundReportEntry[];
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
  latitude: number | null;
  longitude: number | null;
  locationText: string | null;
  forwarded: boolean;
  institutionName: string | null;
}

export interface InfoRequestDto {
  id: string;
  requestText: string;
  responseText: string | null;
  status: "PENDING" | "ANSWERED";
  requestedAt: string;
  respondedAt: string | null;
}

export interface CaseEvent {
  id: string;
  caseId: string;
  actorId: string;
  eventType: string;
  description: string;
  previousStatus: string | null;
  newStatus: string | null;
  visibility: Visibility;
  createdAt: string;
}

export interface CitizenCaseDetailResponse {
  caseInfo: CaseSummaryDto;
  evidences: Evidence[];
  informationRequests: InfoRequestDto[];
  events: CaseEvent[];
}

export interface Evidence {
  id: string;
  caseId: string;
  submittedBy: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  checksum: string;
  evidenceSource:
      | "CITIZEN_SUBMITTED"
      | "INSTITUTION_SUBMITTED"
      | "INTERNALLY_REVIEWED"
      | "OFFICIAL_SOURCE"
      | "SIMULATED_DATA";
  reviewStatus: string;
  visibility: Visibility;
  publicationStatus: PublicationStatus;
  description: string | null;
  submittedAt: string;
}

export interface InstitutionResponse {
  id: string;
  caseId: string;
  institutionUserId: string;
  responseText: string;
  visibility: Visibility;
  publicationStatus: PublicationStatus;
  submittedAt: string;
}

export interface Review {
  id: string;
  caseId: string;
  reviewerId: string;
  assessment: string;
  findings: string;
  recommendation: string | null;
  createdAt: string;
}

export interface Resolution {
  id: string;
  caseId: string;
  institutionUserId: string;
  description: string;
  followUpEvidenceId: string | null;
  actualCost: number | null;
  visibility: Visibility;
  publicationStatus: PublicationStatus;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface FullCaseWorkspaceResponse {
  caseInfo: CaseSummaryDto;
  evidences: Evidence[];
  informationRequests: { request: InfoRequestDto }[];
  institutionResponses: InstitutionResponse[];
  reviews: Review[];
  resolutions: Resolution[];
  events: CaseEvent[];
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
  latitude: number | null;
  longitude: number | null;
  locationText: string | null;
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

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  path: string;
}
export interface PublicProjectStat {
  projectId: string;
  projectCode: string;
  name: string;
  location: string;
  totalCases: number;
  closedCases: number;
}

export interface PublicMapPoint {
  id: string;
  caseNumber: string;
  title: string;
  status: string;
  latitude: number;
  longitude: number;
  locationText: string | null;
  projectId: string;
}

export interface PublicStatsResponse {
  totalCases: number;
  screenedCases: number;
  closedCases: number;
  publishedCases: number;
  projectCount: number;
  byStatus: Record<string, number>;
  projects: PublicProjectStat[];
  points: PublicMapPoint[];
}

export interface NotificationDto {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  caseId: string | null;
  read: boolean;
  createdAt: string;
}
