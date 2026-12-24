"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { admissionService } from "@/services/admissionService";
import { generateApplicationId, generateId } from "@/utils/formatters";
import { useAuth } from "@/context/AuthContext";

const AdmissionsContext = createContext(null);

export function AdmissionsProvider({ children }) {
  const { isAuthenticated, hydrated: authHydrated } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const loadFeed = useCallback(async () => {
    if (!isAuthenticated) {
      // Never fetch or expose student admission records to unauthenticated visitors
      setAdmissions([]);
      setActivities([]);
      setHydrated(true);
      return;
    }
    try {
      const feed = await admissionService.fetchDashboardFeed();
      setAdmissions(feed.admissions || []);
      setActivities(feed.activities || []);
    } catch {
      setAdmissions([]);
      setActivities([]);
    } finally {
      setHydrated(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authHydrated) return;
    loadFeed();
  }, [authHydrated, loadFeed]);

  const submitAdmission = useCallback(
    async (formData, documents = []) => {
      const apiRes = await admissionService.submitAdmissionApplication({
        ...formData,
        documents,
      });

      const newRecord = {
        id: apiRes.id || generateId("adm"),
        applicationId: apiRes.id || generateApplicationId(),
        ...formData,
        status: "New",
        submittedAt: apiRes.submittedAt || new Date().toISOString(),
        internalNotes: "",
        documents: Array.isArray(apiRes.uploadedFiles) && apiRes.uploadedFiles.length > 0
          ? apiRes.uploadedFiles.map((f, i) => ({ ...f, id: `doc-${i + 1}` }))
          : documents,
        sheetTab: apiRes.sheetTab,
        driveFolderUrl: apiRes.driveFolderUrl || "",
        delivery: {
          configured: Boolean(apiRes.configured),
          emailSent: Boolean(apiRes.emailSent),
          sheetSaved: Boolean(apiRes.sheetSaved),
          driveSaved: Boolean(apiRes.driveSaved),
          recipient: apiRes.recipient || "tyrion.mastermind@gmail.com",
          sheetTab: apiRes.sheetTab,
          driveFolderUrl: apiRes.driveFolderUrl || "",
        },
      };

      if (isAuthenticated) {
        setAdmissions((prev) => [newRecord, ...prev]);
      }
      return newRecord;
    },
    [isAuthenticated]
  );

  const updateAdmissionStatus = useCallback(
    async (id, status) => {
      await admissionService.updateAdmission(id, { status });
      setAdmissions((prev) =>
        prev.map((item) => (item.id === id || item.applicationId === id ? { ...item, status } : item))
      );
    },
    []
  );

  const updateAdmissionNotes = useCallback(
    async (id, internalNotes) => {
      await admissionService.updateAdmission(id, { internalNotes });
      setAdmissions((prev) =>
        prev.map((item) =>
          item.id === id || item.applicationId === id ? { ...item, internalNotes } : item
        )
      );
    },
    []
  );

  const deleteAdmission = useCallback(
    async (id) => {
      await admissionService.deleteAdmission(id);
      setAdmissions((prev) =>
        prev.filter((item) => item.id !== id && item.applicationId !== id)
      );
    },
    []
  );

  const resetAdmissions = useCallback(async () => {
    await loadFeed();
  }, [loadFeed]);

  return (
    <AdmissionsContext.Provider
      value={{
        admissions,
        activities,
        hydrated,
        refreshAdmissions: loadFeed,
        submitAdmission,
        updateAdmissionStatus,
        updateAdmissionNotes,
        deleteAdmission,
        resetAdmissions,
      }}
    >
      {children}
    </AdmissionsContext.Provider>
  );
}

export function useAdmissions() {
  const ctx = useContext(AdmissionsContext);
  if (!ctx) throw new Error("useAdmissions must be used within AdmissionsProvider");
  return ctx;
}
