"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_THEME, DEFAULT_THEME_PRESETS } from "@/mock/defaultTheme";
import { themeService } from "@/services/themeService";
import { applyThemeVarsToRoot } from "@/utils/themeVars";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [publishedTheme, setPublishedTheme] = useState(DEFAULT_THEME);
  const [draftTheme, setDraftTheme] = useState(DEFAULT_THEME);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    themeService.fetchPublishedTheme().then((theme) => {
      if (!active) return;
      setPublishedTheme(theme);
      setDraftTheme(theme);
      applyThemeVarsToRoot(theme);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyThemeVarsToRoot(isPreviewing ? draftTheme : publishedTheme);
  }, [draftTheme, publishedTheme, isPreviewing, hydrated]);

  const updateDraftColor = useCallback((key, value) => {
    setDraftTheme((prev) => ({
      ...prev,
      mode: prev.mode === "custom" ? "custom" : prev.mode,
      colors: { ...prev.colors, [key]: value },
    }));
  }, []);

  const updateDraftTypography = useCallback((key, value) => {
    setDraftTheme((prev) => ({
      ...prev,
      typography: { ...prev.typography, [key]: value },
    }));
  }, []);

  const updateDraftAppearance = useCallback((key, value) => {
    setDraftTheme((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, [key]: value },
    }));
  }, []);

  const setDraftMode = useCallback((mode) => {
    if (mode === "dark") {
      setDraftTheme(structuredClone(DEFAULT_THEME_PRESETS.obsidianWarrior));
    } else if (mode === "light") {
      setDraftTheme(structuredClone(DEFAULT_THEME_PRESETS.crimsonDojo));
    } else {
      setDraftTheme((prev) => ({ ...prev, mode: "custom", name: "Custom Brand Theme" }));
    }
  }, []);

  const applyPreset = useCallback((presetKey) => {
    const preset = DEFAULT_THEME_PRESETS[presetKey];
    if (preset) {
      setDraftTheme(structuredClone(preset));
    }
  }, []);

  const saveDraft = useCallback(async () => {
    await themeService.saveDraftTheme(draftTheme);
    return draftTheme;
  }, [draftTheme]);

  const publishTheme = useCallback(async (themeOverride = null) => {
    const next = themeOverride || draftTheme;
    await themeService.publishTheme(next);
    setPublishedTheme(next);
    setDraftTheme(next);
    setIsPreviewing(false);
    applyThemeVarsToRoot(next);
    return next;
  }, [draftTheme]);

  const resetTheme = useCallback(async () => {
    const fresh = await themeService.resetTheme();
    setPublishedTheme(fresh);
    setDraftTheme(fresh);
    setIsPreviewing(false);
    applyThemeVarsToRoot(fresh);
    return fresh;
  }, []);

  const revertDraftToPublished = useCallback(() => {
    setDraftTheme(structuredClone(publishedTheme));
    setIsPreviewing(false);
  }, [publishedTheme]);

  return (
    <ThemeContext.Provider
      value={{
        publishedTheme,
        draftTheme,
        presets: DEFAULT_THEME_PRESETS,
        isPreviewing,
        setIsPreviewing,
        hydrated,
        updateDraftColor,
        updateDraftTypography,
        updateDraftAppearance,
        setDraftMode,
        applyPreset,
        saveDraft,
        publishTheme,
        resetTheme,
        revertDraftToPublished,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
