import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { MOCK_ADMISSIONS, MOCK_ACTIVITIES } from "@/mock/mockAdmissions";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

function stripSensitiveDocData(admission) {
  return {
    ...admission,
    documents: (admission.documents || []).map((doc) => ({
      id: doc.id,
      label: doc.label,
      name: doc.name,
      type: doc.type,
      size: doc.size,
      url: doc.isDemoAsset ? doc.url : "",
      isDemoAsset: Boolean(doc.isDemoAsset),
      previewOnlySession: !doc.isDemoAsset,
    })),
  };
}

export const admissionService = {
  async fetchAll() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.get("/api/admissions", { baseURL: "" });
      return data?.admissions || [];
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.admissions, null);
    return saved || structuredClone(MOCK_ADMISSIONS);
  },

  async fetchActivities() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.get("/api/admissions", { baseURL: "" });
      return data?.activities || [];
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.activities, null);
    return saved || structuredClone(MOCK_ACTIVITIES);
  },

  async fetchDashboardFeed() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.get("/api/admissions", { baseURL: "" });
      return {
        admissions: data?.admissions || [],
        activities: data?.activities || [],
      };
    }
    return {
      admissions: storageService.get(APP_CONFIG.storageKeys.admissions, structuredClone(MOCK_ADMISSIONS)),
      activities: storageService.get(APP_CONFIG.storageKeys.activities, structuredClone(MOCK_ACTIVITIES)),
    };
  },

  async saveAll(admissions) {
    if (isSupabaseClientConfigured()) return admissions;
    const safeList = admissions.map(stripSensitiveDocData);
    storageService.set(APP_CONFIG.storageKeys.admissions, safeList);
    return admissions;
  },

  async saveActivities(activities) {
    if (isSupabaseClientConfigured()) return activities;
    storageService.set(APP_CONFIG.storageKeys.activities, activities.slice(0, 30));
    return activities;
  },

  async updateAdmission(id, updates) {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.patch(`/api/admissions/${encodeURIComponent(id)}`, updates, {
        baseURL: "",
      });
      if (!data?.ok) throw new Error(data?.error || "Failed to update admission.");
      return data.data;
    }
    return null;
  },

  async deleteAdmission(id) {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.delete(`/api/admissions/${encodeURIComponent(id)}`, {
        baseURL: "",
      });
      if (!data?.ok) throw new Error(data?.error || "Failed to delete admission.");
      return true;
    }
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
      timeout: 30000,
    });
    if (!data?.ok) {
      throw new Error(data?.error || "Could not submit admission application.");
    }
    return data;
  },

  async resetDemoData() {
    storageService.remove(APP_CONFIG.storageKeys.admissions);
    storageService.remove(APP_CONFIG.storageKeys.activities);
    return {
      admissions: structuredClone(MOCK_ADMISSIONS),
      activities: structuredClone(MOCK_ACTIVITIES),
    };
  },
};
