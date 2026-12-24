"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MOCK_ADMISSIONS, MOCK_ACTIVITIES } from "@/mock/mockAdmissions";
import { admissionService } from "@/services/admissionService";
import { generateApplicationId, generateId } from "@/utils/formatters";

const AdmissionsContext = createContext(null);

export function AdmissionsProvider({ children }) {
  const [admissions, setAdmissions] = useState(MOCK_ADMISSIONS);
  const [activities, setActivities] = useState(MOCK_ACTIVITIES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([admissionService.fetchAll(), admissionService.fetchActivities()]).then(
      ([admList, actList]) => {
        if (!active) return;
        setAdmissions(admList);
        setActivities(actList);
        setHydrated(true);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const pushActivity = useCallback(
    async (entry) => {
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
      await new Promise((r) => setTimeout(r, 850));
      const newRecord = {
        id: generateId("adm"),
        applicationId: generateApplicationId(),
        ...formData,
        status: "New",
        submittedAt: new Date().toISOString(),
        internalNotes: "",
        documents,
      };
      const next = [newRecord, ...admissions];
      setAdmissions(next);
      await admissionService.saveAll(next);
      await pushActivity({
        type: "admission",
        title: "New admission submitted",
        detail: `${newRecord.studentName} applied for ${newRecord.course} (${newRecord.applicationId})`,
      });
      return newRecord;
    },
    [admissions, pushActivity]
  );

  const updateAdmissionStatus = useCallback(
    async (id, status) => {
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
      const next = admissions.filter((item) => item.id !== id);
      setAdmissions(next);
      await admissionService.saveAll(next);
    },
    [admissions]
  );

  const resetAdmissions = useCallback(async () => {
    const res = await admissionService.resetDemoData();
    setAdmissions(res.admissions);
    setActivities(res.activities);
  }, []);

  return (
    <AdmissionsContext.Provider
      value={{
        admissions,
        activities,
        hydrated,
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
