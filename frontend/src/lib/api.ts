// Thin typed REST client for the Pantau Publik backend.
// Every call goes through the Next.js `/api/:path*` rewrite proxy (see next.config.ts),
// so the browser only ever talks to its own origin and the HttpOnly auth cookie is
// forwarded automatically by the browser (credentials: 'include').
import type {
    CaseSummaryDto,
    CitizenCaseDetailResponse,
    Evidence,
    FullCaseWorkspaceResponse,
    InfoRequestDto,
    InstitutionFundInfo,
    NotificationDto,
    ProjectDetailResponse,
    ProjectFundReport,
    ProjectSummary,
    PublicationStatus,
    PublicCaseDetailResponse,
    PublicCaseSummary,
    PublicStatsResponse,
    PublicTimelineEvent,
    Resolution,
    Review,
    UserResponse,
    WorkItemDetailResponse,
    WorkItemSummary,
} from "@/types/api";

const BASE = "/api/v1";

export class ApiError extends Error {
    status: number;
    code: string;
    path?: string;

    constructor(status: number, code: string, message: string, path?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.path = path;
    }
}

function getCsrfToken(): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith("XSRF-TOKEN="));
    return match ? decodeURIComponent(match.slice("XSRF-TOKEN=".length)) : null;
}

function handleSessionExpired(path: string) {
    if (
        typeof window !== "undefined" &&
        !path.startsWith("/auth/login") &&
        !path.startsWith("/auth/logout") &&
        !path.startsWith("/auth/me") &&
        !window.location.pathname.startsWith("/login")
    ) {
        localStorage.removeItem("jb_last_activity_at");
        window.location.href = "/login?reason=expired";
    }
}

async function request<T>(
    path: string,
    init?: RequestInit & { json?: unknown },
    isCsrfRetry = false
): Promise<T> {
    const { json, headers, ...rest } = init ?? {};
    const method = (rest.method ?? "GET").toUpperCase();
    const isMutating = !["GET", "HEAD", "OPTIONS"].includes(method);
    const csrfToken = isMutating ? getCsrfToken() : null;

    const res = await fetch(`${BASE}${path}`, {
        ...rest,
        credentials: "include",
        headers: {
            ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
            ...(csrfToken ? { "X-XSRF-TOKEN": csrfToken } : {}),
            ...headers,
        },
        body: json !== undefined ? JSON.stringify(json) : rest.body,
    });

    if (isMutating && !isCsrfRetry && (res.status === 401 || res.status === 403)) {
        const refreshedToken = getCsrfToken();
        if (refreshedToken && refreshedToken !== csrfToken) {
            return request<T>(path, init, true);
        }
    }

    if (res.status === 204) {
        return undefined as T;
    }

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await res.json().catch(() => null) : null;

    if (!res.ok) {
        if (res.status === 401) {
            handleSessionExpired(path);
        }
        if (payload && typeof payload === "object" && "code" in payload) {
            const err = payload as { code: string; message: string; path?: string };
            throw new ApiError(res.status, err.code, err.message, err.path);
        }
        throw new ApiError(res.status, "UNKNOWN_ERROR", res.statusText || "Terjadi kesalahan.");
    }

    return payload as T;
}

async function uploadFile<T>(
    path: string,
    file: File,
    description?: string,
    isCsrfRetry = false
): Promise<T> {
    const form = new FormData();
    form.append("file", file);
    if (description) form.append("description", description);

    const csrfToken = getCsrfToken();
    const res = await fetch(`${BASE}${path}`, {
        method: "POST",
        credentials: "include",
        headers: csrfToken ? { "X-XSRF-TOKEN": csrfToken } : {},
        body: form,
    });

    if (!isCsrfRetry && (res.status === 401 || res.status === 403)) {
        const refreshedToken = getCsrfToken();
        if (refreshedToken && refreshedToken !== csrfToken) {
            return uploadFile<T>(path, file, description, true);
        }
    }

    const payload = await res.json().catch(() => null);
    if (!res.ok) {
        if (res.status === 401) {
            handleSessionExpired(path);
        }
        const err = (payload ?? {}) as { code?: string; message?: string };
        throw new ApiError(res.status, err.code ?? "UNKNOWN_ERROR", err.message ?? res.statusText);
    }
    return payload as T;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const authApi = {
    login: (email: string, password: string) =>
        request<UserResponse>("/auth/login", { method: "POST", json: { email, password } }),
    register: (name: string, email: string, password: string) =>
        request<UserResponse>("/auth/register", { method: "POST", json: { name, email, password } }),
    me: () => request<UserResponse>("/auth/me"),
    updateProfile: (name: string) =>
        request<UserResponse>("/auth/profile", { method: "PATCH", json: { name } }),
    changePassword: (currentPassword: string, newPassword: string) =>
        request<void>("/auth/change-password", {
            method: "POST",
            json: { currentPassword, newPassword },
        }),
    logout: () => request<void>("/auth/logout", { method: "POST" }),
    verifyEmail: (token: string) =>
        request<{ message: string }>("/auth/verify-email", { method: "POST", json: { token } }),
    resendVerification: (email: string) =>
        request<{ message: string }>("/auth/resend-verification", { method: "POST", json: { email } }),
    forgotPassword: (email: string) =>
        request<{ message: string }>("/auth/forgot-password", { method: "POST", json: { email } }),
    resetPassword: (token: string, newPassword: string) =>
        request<{ message: string }>("/auth/reset-password", {
            method: "POST",
            json: { token, newPassword },
        }),
};

// ---------------------------------------------------------------------------
// Public project / work-item browsing
// ---------------------------------------------------------------------------
export const publicApi = {
    listProjects: () => request<ProjectSummary[]>("/projects"),
    getProject: (id: string) => request<ProjectDetailResponse>(`/projects/${id}`),
    listWorkItems: (projectId: string) =>
        request<WorkItemSummary[]>(`/projects/${projectId}/work-items`),
    getWorkItem: (id: string) => request<WorkItemDetailResponse>(`/work-items/${id}`),
    listPublishedCases: (projectId: string) =>
        request<PublicCaseSummary[]>(`/projects/${projectId}/cases`),
    listPublishedCasesByWorkItem: (workItemId: string) =>
        request<PublicCaseSummary[]>(`/work-items/${workItemId}/cases`),
    stats: () => request<PublicStatsResponse>("/public/stats"),
    getPublicCase: (id: string) => request<PublicCaseDetailResponse>(`/public/cases/${id}`),
    getPublicTimeline: (id: string) =>
        request<PublicTimelineEvent[]>(`/public/cases/${id}/timeline`),
    getProjectFundReport: (projectId: string) =>
        request<ProjectFundReport>(`/projects/${projectId}/fund-report`),
    evidenceFileUrl: (caseId: string, evidenceId: string) =>
        `${BASE}/cases/${caseId}/evidence/${evidenceId}/file`,
};

// ---------------------------------------------------------------------------
// Citizen
// ---------------------------------------------------------------------------
export const citizenApi = {
    submitCase: (payload: {
        projectId: string;
        workItemId: string;
        title: string;
        description: string;
        latitude?: number | null;
        longitude?: number | null;
        locationText?: string | null;
    }) => request<CaseSummaryDto>("/cases", { method: "POST", json: payload }),

    myCases: () => request<CaseSummaryDto[]>("/cases/my"),

    getCase: (id: string) => request<CitizenCaseDetailResponse>(`/cases/${id}`),

    informationRequests: (id: string) =>
        request<InfoRequestDto[]>(`/cases/${id}/information-requests`),

    submitAdditionalInfo: (id: string, responseText: string) =>
        request<CaseSummaryDto>(`/cases/${id}/additional-information`, {
            method: "POST",
            json: { responseText },
        }),

    uploadEvidence: (caseId: string, file: File, description?: string) =>
        uploadFile<Evidence>(`/cases/${caseId}/evidence`, file, description),

    deleteEvidence: (caseId: string, evidenceId: string) =>
        request<void>(`/cases/${caseId}/evidence/${evidenceId}`, { method: "DELETE" }),
};

// ---------------------------------------------------------------------------
// Reviewer
// ---------------------------------------------------------------------------
export const reviewerApi = {
    queue: () => request<CaseSummaryDto[]>("/review/cases"),
    getCase: (id: string) => request<FullCaseWorkspaceResponse>(`/review/cases/${id}`),
    reporterContact: (id: string) =>
        request<{ name: string; email: string }>(`/review/cases/${id}/reporter-contact`),

    notifyReporter: (id: string, subject: string, body: string) =>
        request<void>(`/review/cases/${id}/notify-reporter`, {
            method: "POST",
            json: { subject, body },
        }),


    requestInformation: (id: string, requestText: string) =>
        request<CaseSummaryDto>(`/review/cases/${id}/request-information`, {
            method: "POST",
            json: { requestText },
        }),

    forward: (id: string, notes: string) =>
        request<CaseSummaryDto>(`/review/cases/${id}/forward`, {
            method: "POST",
            json: { notes },
        }),

    assessment: (id: string, assessment: string, findings: string, recommendation?: string) =>
        request<Review>(`/review/cases/${id}/assessment`, {
            method: "POST",
            json: { assessment, findings, recommendation },
        }),

    requestCorrection: (id: string, reason: string) =>
        request<CaseSummaryDto>(`/review/cases/${id}/request-correction`, {
            method: "POST",
            json: { reason },
        }),

    casePublicationDecision: (id: string, decision: "APPROVED" | "REJECTED", reason: string) =>
        request<CaseSummaryDto>(`/review/cases/${id}/publication-decision`, {
            method: "POST",
            json: { decision, reason },
        }),

    evidencePublicationDecision: (
        evidenceId: string,
        decision: "APPROVED" | "REJECTED",
        reason: string
    ) =>
        request<Evidence>(`/review/evidence/${evidenceId}/publication-decision`, {
            method: "POST",
            json: { decision, reason },
        }),

    responsePublicationDecision: (
        responseId: string,
        decision: "APPROVED" | "REJECTED",
        reason: string
    ) =>
        request<{ id: string; publicationStatus: PublicationStatus }>(
            `/review/responses/${responseId}/publication-decision`,
            {
                method: "POST",
                json: { decision, reason },
            }
        ),

    resolutionPublicationDecision: (
        resolutionId: string,
        decision: "APPROVED" | "REJECTED",
        reason: string
    ) =>
        request<{ id: string; publicationStatus: PublicationStatus }>(
            `/review/resolutions/${resolutionId}/publication-decision`,
            {
                method: "POST",
                json: { decision, reason },
            }
        ),

    close: (id: string, outcome: string, closureReason: string) =>
        request<CaseSummaryDto>(`/review/cases/${id}/close`, {
            method: "POST",
            json: { outcome, closureReason },
        }),
};

// ---------------------------------------------------------------------------
// Institution
// ---------------------------------------------------------------------------
export const institutionApi = {
    assignedCases: () => request<CaseSummaryDto[]>("/institution/cases"),
    getCase: (id: string) => request<FullCaseWorkspaceResponse>(`/institution/cases/${id}`),

    submitResponse: (id: string, responseText: string) =>
        request<CaseSummaryDto>(`/institution/cases/${id}/response`, {
            method: "POST",
            json: { responseText },
        }),

    uploadFollowUpEvidence: (caseId: string, file: File, description?: string) =>
        uploadFile<Evidence>(`/institution/cases/${caseId}/resolution-evidence`, file, description),

    submitCorrectiveAction: (id: string, description: string, actualCost: number, followUpEvidenceId?: string) =>
        request<CaseSummaryDto>(`/institution/cases/${id}/resolution`, {
            method: "POST",
            json: { description, followUpEvidenceId, actualCost },
        }),

    // ---- Manajemen anggaran proyek (institusi tidak bisa tambah/hapus proyek) ----
    listProjects: () => request<ProjectSummary[]>("/institution/projects"),
    getProject: (id: string) => request<ProjectDetailResponse>(`/institution/projects/${id}`),
    getFundInfo: () => request<InstitutionFundInfo>("/institution/projects/funds"),
    upsertFund: (totalAmount: number) =>
        request<InstitutionFundInfo>("/institution/projects/funds", {
            method: "PUT",
            json: { totalAmount },
        }),
    allocateBudget: (projectId: string, amount: number) =>
        request<ProjectSummary>(`/institution/projects/${projectId}/budget-allocation`, {
            method: "PUT",
            json: { amount },
        }),

    createWorkItem: (projectId: string, payload: WorkItemUpsertPayload) =>
        request<WorkItemSummary>(`/institution/projects/${projectId}/work-items`, {
            method: "POST",
            json: payload,
        }),
    updateWorkItem: (projectId: string, workItemId: string, payload: WorkItemUpsertPayload) =>
        request<WorkItemSummary>(`/institution/projects/${projectId}/work-items/${workItemId}`, {
            method: "PUT",
            json: payload,
        }),
    deleteWorkItem: (projectId: string, workItemId: string) =>
        request<void>(`/institution/projects/${projectId}/work-items/${workItemId}`, {
            method: "DELETE",
        }),
};

export interface WorkItemUpsertPayload {
    code: string;
    name: string;
    description: string;
    locationDescription?: string | null;
    plannedScope?: string | null;
    displayOrder: number;
}

export type { Resolution };

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
export interface AdminUserItem {
    id: string;
    name: string;
    email: string;
    role: "CITIZEN" | "REVIEWER" | "INSTITUTION" | "ADMIN";
    active: boolean;
    createdAt: string | null;
}

export interface AuditLogItem {
    id: string;
    caseNumber: string | null;
    actorName: string;
    actorRole: string;
    eventType: string;
    description: string;
    previousStatus: string | null;
    newStatus: string | null;
    visibility: string;
    createdAt: string | null;
}

export const adminApi = {
    listUsers: () => request<AdminUserItem[]>("/admin/users"),
    createUser: (payload: {
        name: string;
        email: string;
        password: string;
        role: "REVIEWER" | "INSTITUTION" | "ADMIN";
    }) => request<AdminUserItem>("/admin/users", { method: "POST", json: payload }),
    toggleUserActive: (id: string) =>
        request<{ id: string; active: boolean }>(`/admin/users/${id}/toggle-active`, {
            method: "PATCH",
        }),
    deleteUser: (id: string) =>
        request<{ id: string; deleted: boolean }>(`/admin/users/${id}`, {
            method: "DELETE",
        }),
    listAuditLogs: (page = 0, size = 50) =>
        request<AuditLogItem[]>(`/admin/audit-logs?page=${page}&size=${size}`),
};
// ---------------------------------------------------------------------------
// Notifications (all roles)
// ---------------------------------------------------------------------------
export const notificationApi = {
    list: () => request<NotificationDto[]>("/notifications"),
    unreadCount: () => request<{ count: number }>("/notifications/unread-count"),
    markRead: (id: string) => request<void>(`/notifications/${id}/read`, { method: "POST" }),
    markAllRead: () => request<void>("/notifications/read-all", { method: "POST" }),
};
