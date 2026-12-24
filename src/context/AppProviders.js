"use client";

import { ToastProvider } from "./ToastContext";
import { ThemeProvider } from "./ThemeContext";
import { CMSProvider } from "./CMSContext";
import { AdmissionsProvider } from "./AdmissionsContext";
import { AuthProvider } from "./AuthContext";

export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <ThemeProvider>
        <CMSProvider>
          <AdmissionsProvider>
            <AuthProvider>{children}</AuthProvider>
          </AdmissionsProvider>
        </CMSProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}
