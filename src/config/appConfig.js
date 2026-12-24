export const APP_CONFIG = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Krishna Sports Academy",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1",
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API !== "false",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
  storageKeys: {
    cms: "ksa_cms_content_v1",
    theme: "ksa_theme_config_v1",
    themeDraft: "ksa_theme_draft_v1",
    admissions: "ksa_mock_admissions_v1",
    activities: "ksa_mock_activities_v1",
    authSession: "ksa_demo_auth_session_v1",
    adminProfile: "ksa_demo_admin_profile_v1",
  },
  uploadLimits: {
    maxFileSizeMB: 3,
    maxFileSizeBytes: 3 * 1024 * 1024,
    allowedImageTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedDocTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  },
};

export const ADMISSION_STATUSES = [
  "New",
  "Under Review",
  "Approved",
  "Rejected",
];

export const STATUS_STYLES = {
  New: {
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500/25",
    dot: "bg-blue-500",
  },
  "Under Review": {
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/25",
    dot: "bg-amber-500",
  },
  Approved: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/25",
    dot: "bg-emerald-500",
  },
  Rejected: {
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/25",
    dot: "bg-rose-500",
  },
};

export const FONT_OPTIONS = [
  { label: "Inter (Clean Modern)", value: "Inter", css: "'Inter', system-ui, sans-serif" },
  { label: "Oswald (Bold Athletic)", value: "Oswald", css: "'Oswald', system-ui, sans-serif" },
  { label: "Barlow Condensed (Sports Impact)", value: "Barlow Condensed", css: "'Barlow Condensed', system-ui, sans-serif" },
  { label: "Plus Jakarta Sans (Geometric)", value: "Plus Jakarta Sans", css: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { label: "Bebas Neue (Dojo Display)", value: "Bebas Neue", css: "'Bebas Neue', system-ui, sans-serif" },
  { label: "Montserrat (Strong Classic)", value: "Montserrat", css: "'Montserrat', system-ui, sans-serif" },
];

export const BORDER_RADIUS_OPTIONS = [
  { label: "Sharp (0px)", value: "0px" },
  { label: "Crisp (4px)", value: "4px" },
  { label: "Modern (10px)", value: "10px" },
  { label: "Rounded (16px)", value: "16px" },
  { label: "Soft (24px)", value: "24px" },
];

export const BUTTON_STYLE_OPTIONS = [
  { label: "Solid Bold", value: "solid" },
  { label: "Outline", value: "outline" },
  { label: "Pill", value: "pill" },
  { label: "Sharp Tactical", value: "sharp" },
];

export const CARD_STYLE_OPTIONS = [
  { label: "Elevated Shadow", value: "elevated" },
  { label: "Crisp Bordered", value: "bordered" },
  { label: "Flat Minimal", value: "flat" },
  { label: "Glass Subtle", value: "glass" },
];

export const SPACING_OPTIONS = [
  { label: "Compact", value: "compact", py: "3.5rem" },
  { label: "Balanced", value: "balanced", py: "5rem" },
  { label: "Spacious", value: "spacious", py: "7rem" },
];
