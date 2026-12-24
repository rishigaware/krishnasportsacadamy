"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "@/services/authService";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    authService.getSessionAsync().then((existing) => {
      if (!active) return;
      setSession(existing);
      setHydrated(true);
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
        if (!active) return;
        if (!next?.user) {
          setSession(null);
        } else {
          authService.getSessionAsync().then((mapped) => {
            if (active) setSession(mapped);
          });
        }
      });
      return () => {
        active = false;
        listener?.subscription?.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const nextSession = await authService.login(credentials);
    setSession(nextSession);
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

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        isAuthenticated: Boolean(session?.authenticated),
        isLiveAuth: authService.isLiveAuth(),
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
