import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import api from "./api";
import { AuthContext, useAuth } from "./auth-context";
import type { Role, User } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const interceptor = api.interceptors.response.use(undefined, (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== "/auth/login") {
        setUser(null);
      }
      return Promise.reject(error);
    });
    api.get<{ data: User }>("/auth/me", { signal: controller.signal })
      .then(({ data }) => setUser(data.data))
      .catch((error: unknown) => {
        if (!controller.signal.aborted && (!axios.isAxiosError(error) || error.response?.status !== 401)) {
          setError("Unable to check your session. Please refresh the page.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });

    return () => {
      controller.abort();
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  return <AuthContext.Provider value={{ user, loading, error, setUser }}>{children}</AuthContext.Provider>;
}

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, loading, error } = useAuth();
  const { pathname, search } = useLocation();
  if (loading || (!user && error)) {
    return <p className="py-16 text-center text-slate-600" role="status">{loading ? "Checking your session…" : error}</p>;
  }
  if (!user) return <Navigate replace to="/login" state={{ from: pathname + search }} />;
  if (roles && !roles.includes(user.role)) {
    return <p className="py-16 text-center text-slate-600" role="alert">This page requires a seller or administrator account.</p>;
  }
  return <Outlet />;
}
