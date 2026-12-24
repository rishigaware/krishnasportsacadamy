"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MOCK_ADMISSIONS, MOCK_ACTIVITIES } from "@/mock/mockAdmissions";
import { admissionService } from "@/services/admissionService";
import { generateApplicationId, generateId } from "@/utils/formatters";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";
import { useAuth } from "@/context/AuthContext";

const AdmissionsContext = createContext(null);

export function AdmissionsProvider({ children }) {
  const { isAuthenticated, hydrated: authHydrated } = useAuth();
  const [admissions, setAdmissions] = useState(MOCK_ADMISSIONS);
  const [activities, setActivities] = useState(MOCK_ACTIVITIES);
  const [hydrated, setHydrated] = useState(false);

  const loadFeed = useCallback(async () => {
    const live = isSupabaseClientConfigured();
    if (live && !isAuthenticated) {
      // Never expose student admissions to unauthenticated visitors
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
      if (!live) {
        setAdmissions(MOCK_ADMISSIONS);
        setActivities(MOCK_ACTIVITIES);
      }
    } finally {
      setHydrated(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authHydrated) return;
    loadFeed();
  }, [authHydrated, loadFeed]);

  const pushActivity = useCallback(
    async (entry) => {
      if (isSupabaseClientConfigured()) return;
      const next = [
        {
          id: generateId("act"),
          timestamp: new Date().toISOString(),
          ...entry,
        },
        ...activities,
      ].slice(0, 30);
      setActivities(next);
      await admissionService.saveActivities(next);
    },
    [activities]
  );

  const submitAdmission = useCallback(
    async (formData, documents = []) => {
      const apiRes = await admissionService.submitAdmissionApplication({
        ...formData,
        documents,
      });

      const newRecord = {
        id: apiRes.recordId || generateId("adm"),
        applicationId: apiRes.id || generateApplicationId(),
        ...formData,
        status: "New",
        submittedAt: apiRes.submittedAt || new Date().toISOString(),
        internalNotes: "",
        documents,
        sheetTab: apiRes.sheetTab,
        driveFolderUrl: apiRes.driveFolderUrl || "",
        delivery: {
          configured: Boolean(apiRes.configured),
          emailSent: Boolean(apiRes.emailSent),
          sheetSaved: Boolean(apiRes.sheetSaved),
          driveSaved: Boolean(apiRes.driveSaved),
          dbSaved: Boolean(apiRes.dbSaved),
          recipient: apiRes.recipient || "tyrion.mastermind@gmail.com",
          sheetTab: apiRes.sheetTab,
          driveFolderUrl: apiRes.driveFolderUrl || "",
        },
      };

      if (!isSupabaseClientConfigured() || isAuthenticated) {
        const next = [newRecord, ...admissions];
        setAdmissions(next);
        await admissionService.saveAll(next);
      }
      await pushActivity({
        type: "admission",
        title: `New ${newRecord.course} admission submitted`,
        detail: `${newRecord.studentName} applied for ${newRecord.course} (${newRecord.applicationId}) -> Tab: ${apiRes.sheetTab || newRecord.course}`,
      });
      return newRecord;
    },
    [admissions, isAuthenticated, pushActivity]
  );

  const updateAdmissionStatus = useCallback(
    async (id, status) => {
      if (isSupabaseClientConfigured()) {
        const updated = await admissionService.updateAdmission(id, { status });
        setAdmissions((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return;
      }

      let targetName = "";
      let targetAppId = "";
      const next = admissions.map((item) => {
        if (item.id === id) {
          targetName = item.studentName;
          targetAppId = item.applicationId;
          return { ...item, status };
        }
        return item;
      });
      setAdmissions(next);
      await admissionService.saveAll(next);
      await pushActivity({
        type: "status",
        title: `Application marked ${status}`,
        detail: `${targetName} (${targetAppId}) status changed to ${status}`,
      });
    },
    [admissions, pushActivity]
  );

  const updateAdmissionNotes = useCallback(
    async (id, internalNotes) => {
      if (isSupabaseClientConfigured()) {
        const updated = await admissionService.updateAdmission(id, { internalNotes });
        setAdmissions((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return;
      }

      const next = admissions.map((item) =>
        item.id === id ? { ...item, internalNotes } : item
      );
      setAdmissions(next);
      await admissionService.saveAll(next);
    },
    [admissions]
  );

  const deleteAdmission = useCallback(
    async (id) => {
      if (isSupabaseClientConfigured()) {
        await admissionService.deleteAdmission(id);
        setAdmissions((prev) => prev.filter((item) => item.id !== id));
        return;
      }

      const next = admissions.filter((item) => item.id !== id);
      setAdmissions(next);
      await admissionService.saveAll(next);
    },
    [admissions]
  );

  const resetAdmissions = useCallback(async () => {
    if (isSupabaseClientConfigured()) {
      await loadFeed();
      return;
    }
    const res = await admissionService.resetDemoData();
    setAdmissions(res.admissions);
    setActivities(res.activities);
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
        pushActivity,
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
