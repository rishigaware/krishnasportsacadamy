import apiClient from "./apiClient";

/**
 * Real server-side Super Admin authentication using signed HttpOnly session cookies.
 * Zero passwords are ever stored in Google Sheets or browser localStorage.
 */
export const authService = {
  async getSession() {
    try {
      const { data } = await apiClient.get("/api/auth/me", { baseURL: "" });
      return {
        authenticated: Boolean(data?.authenticated),
        authConfigured: Boolean(data?.authConfigured),
        mode: data?.mode || "sheets-super-admin",
        user: data?.user || null,
      };
    } catch {
      return {
        authenticated: false,
        authConfigured: false,
        mode: "sheets-super-admin",
        user: null,
      };
    }
  },

  async login({ email, password }) {
    const { data } = await apiClient.post(
      "/api/auth/login",
      { email, password },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Invalid credentials.");
    return {
      authenticated: true,
      authConfigured: true,
      mode: data.mode || "sheets-super-admin",
      user: data.user,
    };
  },

  async logout() {
    await apiClient.post("/api/auth/logout", {}, { baseURL: "" });
  },

  async updateProfile(updates) {
    const { data } = await apiClient.put("/api/auth/profile", updates, {
      baseURL: "",
    });
    if (!data?.ok) throw new Error(data?.error || "Failed to update profile.");
    return data.data;
  },

  async requestPasswordReset(email) {
    const { data } = await apiClient.post(
      "/api/auth/forgot-password",
      { email },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Request failed.");
    return data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const { data } = await apiClient.post(
      "/api/auth/change-password",
      { currentPassword, newPassword },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Password update failed.");
    return data;
  },
};
