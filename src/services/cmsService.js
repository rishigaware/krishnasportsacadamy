import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { DEFAULT_CMS } from "@/mock/defaultCMS";

export const cmsService = {
  async fetchContent() {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get("/cms");
      return data;
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.cms, null);
    if (!saved) return structuredClone(DEFAULT_CMS);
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
  },

  async saveContent(content) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/cms", content);
      return data;
    }
    storageService.set(APP_CONFIG.storageKeys.cms, content);
    return content;
  },

  async resetContent() {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post("/cms/reset");
      return data;
    }
    storageService.remove(APP_CONFIG.storageKeys.cms);
    return structuredClone(DEFAULT_CMS);
  },
};
