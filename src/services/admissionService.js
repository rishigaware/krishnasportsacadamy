import apiClient from "./apiClient";

/**
 * Live Admissions & Inquiries Service backed by Next.js `/api/*` -> Google Sheets + Drive + Email.
 */
export const admissionService = {
  async fetchDashboardFeed() {
    const { data } = await apiClient.get("/api/admissions", { baseURL: "" });
    if (!data?.ok) throw new Error(data?.error || "Failed to load admissions.");
    return {
      admissions: data.admissions || [],
      activities: data.activities || [],
    };
  },

  async fetchAll() {
    const feed = await this.fetchDashboardFeed();
    return feed.admissions;
  },

  async fetchActivities() {
    const feed = await this.fetchDashboardFeed();
    return feed.activities;
  },

  async updateAdmission(applicationId, updates) {
    const { data } = await apiClient.patch(
      `/api/admissions/${encodeURIComponent(applicationId)}`,
      updates,
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to update admission.");
    return data;
  },

  async deleteAdmission(applicationId) {
    const { data } = await apiClient.delete(
      `/api/admissions/${encodeURIComponent(applicationId)}`,
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to delete admission.");
    return true;
  },

  async submitContactInquiry(payload) {
    const { data } = await apiClient.post("/api/contact", payload, {
      baseURL: "",
    });
    if (!data?.ok) {
      throw new Error(data?.error || "Could not submit your inquiry.");
    }
    return data;
  },

  async submitAdmissionApplication(payload) {
    const { data } = await apiClient.post("/api/admissions", payload, {
      baseURL: "",
      timeout: 35000,
    });
    if (!data?.ok) {
      throw new Error(data?.error || "Could not submit admission application.");
    }
    return data;
  },

  async uploadAsset({ fileName, contentType, dataUrl }) {
    const { data } = await apiClient.post(
      "/api/upload",
      { fileName, contentType, dataUrl },
      { baseURL: "", timeout: 35000 }
    );
    if (!data?.ok) throw new Error(data?.error || "Upload failed.");
    return data.file;
  },
};
