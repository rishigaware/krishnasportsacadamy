import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { DEFAULT_THEME } from "@/mock/defaultTheme";

function mergeTheme(saved) {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_THEME);
  return {
    ...structuredClone(DEFAULT_THEME),
    ...saved,
    colors: { ...DEFAULT_THEME.colors, ...(saved.colors || {}) },
    typography: { ...DEFAULT_THEME.typography, ...(saved.typography || {}) },
    appearance: { ...DEFAULT_THEME.appearance, ...(saved.appearance || {}) },
  };
}

/**
 * Live Theme Service backed by Next.js `/api/theme` -> Google Sheets `Theme_Config` tab.
 */
export const themeService = {
  async fetchPublishedTheme() {
    try {
      const { data } = await apiClient.get("/api/theme", { baseURL: "" });
      return mergeTheme(data?.data);
    } catch {
      return structuredClone(DEFAULT_THEME);
    }
  },

  async saveDraftTheme(theme) {
    storageService.set(APP_CONFIG.storageKeys.themeDraft, theme);
    try {
      await apiClient.put("/api/theme", { theme, slot: "draft" }, { baseURL: "" });
    } catch {
      // keep local draft backup if offline or unauthenticated
    }
    return theme;
  },

  async publishTheme(theme) {
    const { data } = await apiClient.put(
      "/api/theme",
      { theme, slot: "published" },
      { baseURL: "" }
    );
    if (!data?.ok) throw new Error(data?.error || "Failed to publish theme.");
    storageService.set(APP_CONFIG.storageKeys.themeDraft, data.data);
    return mergeTheme(data.data);
  },

  async resetTheme() {
    const { data } = await apiClient.post("/api/theme/reset", {}, { baseURL: "" });
    if (!data?.ok) throw new Error(data?.error || "Failed to reset theme.");
    storageService.remove(APP_CONFIG.storageKeys.themeDraft);
    return mergeTheme(data.data);
  },
};
