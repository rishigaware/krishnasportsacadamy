"use client";

import { ToastProvider } from "./ToastContext";
import { ThemeProvider } from "./ThemeContext";
import { CMSProvider } from "./CMSContext";
import { AuthProvider } from "./AuthContext";
import { AdmissionsProvider } from "./AdmissionsContext";

export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <ThemeProvider>
        <CMSProvider>
          <AuthProvider>
            <AdmissionsProvider>{children}</AdmissionsProvider>
          </AuthProvider>
        </CMSProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}
