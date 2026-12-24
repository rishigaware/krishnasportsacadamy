import { FONT_OPTIONS, SPACING_OPTIONS } from "@/config/appConfig";

export function themeToCssVars(theme) {
  if (!theme) return {};
  const bodyFont = FONT_OPTIONS.find((f) => f.value === theme.typography?.fontFamily);
  const headingFont = FONT_OPTIONS.find((f) => f.value === theme.typography?.headingFontFamily);
  const spacing = SPACING_OPTIONS.find((s) => s.value === theme.appearance?.sectionSpacing);

  return {
    "--theme-primary": theme.colors.primary,
    "--theme-secondary": theme.colors.secondary,
    "--theme-accent": theme.colors.accent,
    "--theme-bg": theme.colors.background,
    "--theme-surface": theme.colors.surface,
    "--theme-surface-alt": theme.colors.surfaceAlt,
    "--theme-text": theme.colors.text,
    "--theme-heading": theme.colors.heading,
    "--theme-header": theme.colors.header,
    "--theme-header-text": theme.colors.headerText,
    "--theme-footer": theme.colors.footer,
    "--theme-footer-text": theme.colors.footerText,
    "--theme-btn": theme.colors.buttonBg,
    "--theme-btn-text": theme.colors.buttonText,
    "--theme-btn-hover": theme.colors.buttonHover,
    "--theme-border": theme.colors.border,
    "--theme-font-family": bodyFont ? bodyFont.css : "'Inter', system-ui, sans-serif",
    "--theme-heading-font": headingFont ? headingFont.css : "'Oswald', system-ui, sans-serif",
    "--theme-heading-size": `${theme.typography.headingSizeScale}%`,
    "--theme-body-size": `${theme.typography.bodySize}px`,
    "--theme-font-weight": theme.typography.fontWeight,
    "--theme-radius": theme.appearance.borderRadius,
    "--theme-section-py": spacing ? spacing.py : "5rem",
  };
}

export function applyThemeVarsToRoot(theme) {
  if (typeof document === "undefined" || !theme) return;
  const vars = themeToCssVars(theme);
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, String(value));
  });
  root.setAttribute("data-theme-mode", theme.mode || "light");
  root.setAttribute("data-btn-style", theme.appearance?.buttonStyle || "solid");
  root.setAttribute("data-card-style", theme.appearance?.cardStyle || "bordered");
}
