import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { MOCK_ADMIN_PROFILE } from "@/mock/mockAdmin";

/**
 * FRONTEND DEMO AUTHENTICATION ONLY.
 * -----------------------------------
 * This service simulates login sessions in browser storage purely for UI
 * demonstration. It is NOT secure authentication. Replace these methods with
 * real server-side sessions (HttpOnly cookies / JWT / OAuth) before production.
 */
export const authService = {
  getSession() {
    return storageService.get(APP_CONFIG.storageKeys.authSession, null);
  },

  getProfile() {
    return storageService.get(APP_CONFIG.storageKeys.adminProfile, structuredClone(MOCK_ADMIN_PROFILE));
  },

  async login({ email, password }) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post("/auth/login", { email, password });
      return data;
    }
    await new Promise((r) => setTimeout(r, 550));
    if (!email || !password || password.length < 4) {
      throw new Error("Please enter a valid demo email and a password of at least 4 characters.");
    }
    const profile = this.getProfile();
    const session = {
      authenticated: true,
      mode: "mock-demo",
      user: {
        ...profile,
        email,
        lastLogin: new Date().toISOString(),
      },
    };
    storageService.set(APP_CONFIG.storageKeys.authSession, session);
    return session;
  },

  async logout() {
    if (!APP_CONFIG.useMockApi) {
      await apiClient.post("/auth/logout");
    }
    storageService.remove(APP_CONFIG.storageKeys.authSession);
  },

  async updateProfile(updates) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/auth/profile", updates);
      return data;
    }
    const nextProfile = { ...this.getProfile(), ...updates };
    storageService.set(APP_CONFIG.storageKeys.adminProfile, nextProfile);
    const session = this.getSession();
    if (session) {
      storageService.set(APP_CONFIG.storageKeys.authSession, {
        ...session,
        user: { ...session.user, ...updates },
      });
    }
    return nextProfile;
  },

  async requestPasswordReset(email) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post("/auth/forgot-password", { email });
      return data;
    }
    await new Promise((r) => setTimeout(r, 500));
    return { ok: true, message: "Demo simulation: if this were a live backend, a reset link would be emailed." };
  },

  async changePassword({ currentPassword, newPassword }) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post("/auth/change-password", { currentPassword, newPassword });
      return data;
    }
    await new Promise((r) => setTimeout(r, 500));
    return { ok: true, message: "Demo simulation complete. Password was not stored in browser storage." };
  },
};
