import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { DEFAULT_THEME } from "@/mock/defaultTheme";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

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

export const themeService = {
  async fetchPublishedTheme() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.get("/api/theme", { baseURL: "" });
      return mergeTheme(data?.data);
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.theme, null);
    return mergeTheme(saved);
  },

  async saveDraftTheme(theme) {
    storageService.set(APP_CONFIG.storageKeys.themeDraft, theme);
    return theme;
  },

  async publishTheme(theme) {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.put("/api/theme", theme, { baseURL: "" });
      if (!data?.ok) throw new Error(data?.error || "Failed to publish theme.");
      storageService.set(APP_CONFIG.storageKeys.themeDraft, data.data);
      return mergeTheme(data.data);
    }
    storageService.set(APP_CONFIG.storageKeys.theme, theme);
    storageService.set(APP_CONFIG.storageKeys.themeDraft, theme);
    return theme;
  },

  async resetTheme() {
    if (isSupabaseClientConfigured()) {
      const { data } = await apiClient.post("/api/theme/reset", {}, { baseURL: "" });
      if (!data?.ok) throw new Error(data?.error || "Failed to reset theme.");
      storageService.remove(APP_CONFIG.storageKeys.themeDraft);
      return mergeTheme(data.data);
    }
    storageService.remove(APP_CONFIG.storageKeys.theme);
    storageService.remove(APP_CONFIG.storageKeys.themeDraft);
    return structuredClone(DEFAULT_THEME);
  },
};
