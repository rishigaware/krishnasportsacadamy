"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    authService.getSession().then((res) => {
      if (!active) return;
      setAuthConfigured(res.authConfigured);
      setSession(res.authenticated ? res : null);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const nextSession = await authService.login(credentials);
    setSession(nextSession);
    setAuthConfigured(true);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setSession(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const updated = await authService.updateProfile(updates);
    setSession((prev) =>
      prev ? { ...prev, user: { ...prev.user, ...updated } } : prev
    );
    return updated;
  }, []);

  const role = session?.role || null;
  const isSuperAdmin = Boolean(session?.authenticated && role === "super_admin");

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        role,
        isSuperAdmin,
        isAuthenticated: Boolean(session?.authenticated),
        authConfigured,
        hydrated,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
