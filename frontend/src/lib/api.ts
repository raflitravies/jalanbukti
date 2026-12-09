export class ApiError extends Error {
    status: number;
    code: string;

    constructor(status: number, code: string, message: string) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const isFormData = options.body instanceof FormData;
    const method = (options.method || "GET").toUpperCase();
    const headers: Record<string, string> = {
        ...(options.headers as Record<string, string>),
    };

    if (!isFormData && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
        const xsrf = getCookie("XSRF-TOKEN");
        if (xsrf) {
            headers["X-XSRF-TOKEN"] = xsrf;
        }
    }

    const res = await fetch(path, {
        ...options,
        headers,
        credentials: "include",
    });

    if (res.status === 204) {
        return undefined as T;
    }

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
        throw new ApiError(
            res.status,
            data?.code || "API_ERROR",
            data?.message || "Permintaan gagal diproses."
        );
    }

    return data as T;
}