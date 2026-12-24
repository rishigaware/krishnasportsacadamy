import axios from "axios";
import { APP_CONFIG } from "@/config/appConfig";

/**
 * Centralized Axios HTTP client for same-origin Next.js backend API routes (`/api/*`).
 * Sends HttpOnly session cookies automatically via `withCredentials: true`.
 */
const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 25000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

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
