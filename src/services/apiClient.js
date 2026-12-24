import axios from "axios";
import { APP_CONFIG } from "@/config/appConfig";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Centralized Axios HTTP client.
 * Automatically attaches Supabase Auth access token when the admin is signed in.
 */
const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    if (typeof window !== "undefined") {
      try {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          const token = data?.session?.access_token;
          if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch {
        // leave unauthenticated if session lookup fails
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      error?.message ||
      "Unable to reach the server. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
