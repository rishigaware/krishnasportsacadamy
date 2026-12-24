import axios from "axios";
import { APP_CONFIG } from "@/config/appConfig";

/**
 * Centralized Axios HTTP client configured for future backend API integration.
 * Set NEXT_PUBLIC_USE_MOCK_API=false and NEXT_PUBLIC_API_BASE_URL in Vercel
 * environment variables when connecting to a live REST API.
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
  (config) => {
    // Future auth token attachment point (replace demo check with real HttpOnly cookie or token)
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Unable to reach the server. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
