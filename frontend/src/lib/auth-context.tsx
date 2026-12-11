"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authApi, ApiError } from "@/lib/api";
import type { UserResponse } from "@/types/api";

interface AuthContextValue {
  user: UserResponse | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserResponse>;
  register: (name: string, email: string, password: string) => Promise<UserResponse>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await authApi.me();
      setUser(me);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    authApi
        .me()
        .then((me) => {
          if (!cancelled) setUser(me);
        })
        .catch(() => {
          if (!cancelled) setUser(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const me = await authApi.login(email, password);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const me = await authApi.register(name, email, password);
    try {
      await authApi.logout();
    } catch {
    } finally {
      setUser(null);
    }
    return me;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
    } finally {
      setUser(null);
    }
  }, []);

  return (
      <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
        {children}
      </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const DEMO_ACCOUNTS = [
  {
    role: "CITIZEN" as const,
    label: "Citizen",
    email: "citizen@jalanbukti.demo",
    icon: "person",
    badgeBg: "bg-status-teal-bg",
    badgeText: "text-status-teal-text",
  },
  {
    role: "REVIEWER" as const,
    label: "Reviewer",
    email: "reviewer@jalanbukti.demo",
    icon: "verified_user",
    badgeBg: "bg-status-blue-bg",
    badgeText: "text-status-blue-text",
  },
  {
    role: "INSTITUTION" as const,
    label: "Institution",
    email: "institution@jalanbukti.demo",
    icon: "account_balance",
    badgeBg: "bg-status-purple-bg",
    badgeText: "text-status-purple-text",
  },
  {
    role: "ADMIN" as const,
    label: "Admin",
    email: "admin@jalanbukti.demo",
    icon: "admin_panel_settings",
    badgeBg: "bg-status-gray-bg",
    badgeText: "text-status-gray-text",
  },
];

export const DEMO_PASSWORD = "Demo1234!";

export function roleHome(role: UserResponse["role"]): string {
  switch (role) {
    case "CITIZEN":
      return "/dashboard";
    case "REVIEWER":
      return "/reviewer";
    case "INSTITUTION":
      return "/institution";
    case "ADMIN":
      return "/admin";
  }
}