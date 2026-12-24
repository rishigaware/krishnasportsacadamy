import { APP_CONFIG } from "@/config/appConfig";

export function validateFile(file, { allowPdf = true, maxBytes = APP_CONFIG.uploadLimits.maxFileSizeBytes } = {}) {
  if (!file) return { valid: false, error: "No file selected." };
  const allowed = allowPdf
    ? APP_CONFIG.uploadLimits.allowedDocTypes
    : APP_CONFIG.uploadLimits.allowedImageTypes;

  if (!allowed.includes(file.type)) {
    return {
      valid: false,
      error: allowPdf
        ? "Only JPG, PNG, WEBP, or PDF files are allowed."
        : "Only JPG, PNG, or WEBP image files are allowed.",
    };
  }

  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size exceeds the ${mb} MB limit.`,
    };
  }

  return { valid: true, error: null };
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function isValidPhone(phone) {
  return /^[+]?[\d\s-]{10,15}$/.test((phone || "").trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || "").trim());
}
