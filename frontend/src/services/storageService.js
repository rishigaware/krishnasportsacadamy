/**
 * Safe client-side localStorage abstraction.
 * Allows swapping browser persistence for remote APIs with zero component changes.
 * Never store real sensitive student documents or passwords here.
 */
export const storageService = {
  get(key, fallback) {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    if (typeof window === "undefined") return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  },
};
