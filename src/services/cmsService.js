import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { DEFAULT_CMS } from "@/mock/defaultCMS";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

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

export const cmsService = {
  async fetchContent() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.get("/api/cms", { baseURL: "" });
      return mergeCms(data?.data);
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.cms, null);
    return mergeCms(saved);
  },

  async saveContent(content) {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.put("/api/cms", content, { baseURL: "" });
      if (!data?.ok) throw new Error(data?.error || "Failed to publish CMS content.");
      return mergeCms(data.data);
    }
    storageService.set(APP_CONFIG.storageKeys.cms, content);
    return content;
  },

  async resetContent() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.post("/api/cms/reset", {}, { baseURL: "" });
      if (!data?.ok) throw new Error(data?.error || "Failed to reset CMS content.");
      return mergeCms(data.data);
    }
    storageService.remove(APP_CONFIG.storageKeys.cms);
    return structuredClone(DEFAULT_CMS);
  },
};
