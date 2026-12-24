import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { MOCK_ADMISSIONS, MOCK_ACTIVITIES } from "@/mock/mockAdmissions";

/**
 * NOTE: Document previews submitted in demo mode are NOT persisted as binary
 * blobs in localStorage to avoid storing sensitive student files or exceeding
 * storage quota. Only safe metadata (name, type, size, label) is persisted.
 */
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
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get("/admissions");
      return data;
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.admissions, null);
    return saved || structuredClone(MOCK_ADMISSIONS);
  },

  async fetchActivities() {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get("/activities");
      return data;
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.activities, null);
    return saved || structuredClone(MOCK_ACTIVITIES);
  },

  async saveAll(admissions) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/admissions", admissions);
      return data;
    }
    const safeList = admissions.map(stripSensitiveDocData);
    storageService.set(APP_CONFIG.storageKeys.admissions, safeList);
    return admissions;
  },

  async saveActivities(activities) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/activities", activities);
      return data;
    }
    storageService.set(APP_CONFIG.storageKeys.activities, activities.slice(0, 30));
    return activities;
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
