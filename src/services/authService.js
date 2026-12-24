import apiClient from "./apiClient";

/**
 * Server-side authentication supporting:
 *  - Super Admin (`super_admin`) from `Admin_Credentials` Google Sheet tab
 *  - Basic Admin (`admin`, view-only) from `Admin_Users` Google Sheet tab
 */
export const authService = {
  async getSession() {
    try {
      const { data } = await apiClient.get("/api/auth/me", { baseURL: "" });
      const role = data?.role || (data?.authenticated ? "super_admin" : null);
      return {
        authenticated: Boolean(data?.authenticated),
        authConfigured: Boolean(data?.authConfigured),
        role,
        isSuperAdmin: Boolean(data?.isSuperAdmin ?? role === "super_admin"),
        mode: data?.mode || "sheets-super-admin",
        user: data?.user || null,
      };
    } catch {
      return {
        authenticated: false,
        authConfigured: false,
        role: null,
        isSuperAdmin: false,
        mode: "sheets-super-admin",
        user: null,
      };
    }
  },

  async login({ username, email, password }) {
    const id = username ?? email ?? "";
    const { data } = await apiClient.post(
      "/api/auth/login",
      { username: id, email: id, password },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Invalid credentials.");
    const role = data.role || "super_admin";
    return {
      authenticated: true,
      authConfigured: true,
      role,
      isSuperAdmin: Boolean(data.isSuperAdmin ?? role === "super_admin"),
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

  // --- Super Admin: Manage Basic Admin Users ---
  async listAdminUsers() {
    const { data } = await apiClient.get("/api/admin/users", { baseURL: "" });
    if (!data?.ok) throw new Error(data?.error || "Failed to load admin users.");
    return data;
  },

  async createAdminUser({ username, displayName, password }) {
    const { data } = await apiClient.post(
      "/api/admin/users",
      { username, displayName, password },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to create admin user.");
    return data.user;
  },

  async updateAdminUser(username, updates) {
    const { data } = await apiClient.patch(
      `/api/admin/users/${encodeURIComponent(username)}`,
      updates,
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to update admin user.");
    return data.user;
  },

  async deleteAdminUser(username) {
    const { data } = await apiClient.delete(
      `/api/admin/users/${encodeURIComponent(username)}`,
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to delete admin user.");
    return true;
  },
};
