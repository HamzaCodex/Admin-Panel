import React, { createContext, useContext, useState } from "react";
import { apiFetch } from "./api";

interface AuthState {
  token: string | null;
  role: "super_admin" | "firm_admin" | null;
  tenantId: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtPayload(token: string): any {
  const payload = token.split(".")[1];
  return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
}

function loadInitialState(): AuthState {
  const token = localStorage.getItem("dashboard_token");
  if (!token) return { token: null, role: null, tenantId: null };

  try {
    const payload = decodeJwtPayload(token);
    return { token, role: payload.role, tenantId: payload.tenantId ?? null };
  } catch (error) {
    return { token: null, role: null, tenantId: null };
  }
}

export  function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<AuthState>(loadInitialState);

  async function login(email: string, password: string) {
    const res = await apiFetch<{
      token: String;
      role: String;
      tenantId: string | null;
    }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("dashboard_token", res.token as string);
    setState({
      token: res.token as string,
      role: res.role as any,
      tenantId: res.tenantId,
    });
  }

  function logout() {
    localStorage.removeItem("dashboard_token");
    setState({ token: null, role: null, tenantId: null });
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
