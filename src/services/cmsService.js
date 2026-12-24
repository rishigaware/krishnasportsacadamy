import apiClient from "./apiClient";
import { DEFAULT_CMS } from "@/mock/defaultCMS";

function mergeCms(saved) {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_CMS);
  return {
    ...structuredClone(DEFAULT_CMS),
    ...saved,
    header: { ...DEFAULT_CMS.header, ...(saved.header || {}) },
    hero: { ...DEFAULT_CMS.hero, ...(saved.hero || {}) },
    about: { ...DEFAULT_CMS.about, ...(saved.about || {}) },
    gallery: { ...DEFAULT_CMS.gallery, ...(saved.gallery || {}) },
    contact: { ...DEFAULT_CMS.contact, ...(saved.contact || {}) },
    footer: { ...DEFAULT_CMS.footer, ...(saved.footer || {}) },
  };
}

/**
 * Live CMS Service backed by Next.js `/api/cms` -> Google Sheets `CMS_Data` tab.
 * Every visitor on every device receives the latest published CMS content instantly.
 */
export const cmsService = {
  async fetchContent() {
    try {
      const { data } = await apiClient.get("/api/cms", { baseURL: "" });
      return mergeCms(data?.data);
    } catch {
      return structuredClone(DEFAULT_CMS);
    }
  },

  async saveContent(content) {
    const { data } = await apiClient.put("/api/cms", content, { baseURL: "" });
    if (!data?.ok) throw new Error(data?.error || "Failed to publish CMS content.");
    return mergeCms(data.data);
  },

  async resetContent() {
    const { data } = await apiClient.post("/api/cms/reset", {}, { baseURL: "" });
    if (!data?.ok) throw new Error(data?.error || "Failed to reset CMS content.");
    return mergeCms(data.data);
  },
};
