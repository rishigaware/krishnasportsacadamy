import apiClient from "./apiClient";
import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { DEFAULT_THEME } from "@/mock/defaultTheme";

export const themeService = {
  async fetchPublishedTheme() {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get("/theme");
      return data;
    }
    const saved = storageService.get(APP_CONFIG.storageKeys.theme, null);
    if (!saved) return structuredClone(DEFAULT_THEME);
    return {
      ...structuredClone(DEFAULT_THEME),
      ...saved,
      colors: { ...DEFAULT_THEME.colors, ...(saved.colors || {}) },
      typography: { ...DEFAULT_THEME.typography, ...(saved.typography || {}) },
      appearance: { ...DEFAULT_THEME.appearance, ...(saved.appearance || {}) },
    };
  },

  async saveDraftTheme(theme) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/theme/draft", theme);
      return data;
    }
    storageService.set(APP_CONFIG.storageKeys.themeDraft, theme);
    return theme;
  },

  async publishTheme(theme) {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put("/theme", theme);
      return data;
    }
    storageService.set(APP_CONFIG.storageKeys.theme, theme);
    storageService.set(APP_CONFIG.storageKeys.themeDraft, theme);
    return theme;
  },

  async resetTheme() {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post("/theme/reset");
      return data;
    }
    storageService.remove(APP_CONFIG.storageKeys.theme);
    storageService.remove(APP_CONFIG.storageKeys.themeDraft);
    return structuredClone(DEFAULT_THEME);
  },
};
