"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_CMS } from "@/mock/defaultCMS";
import { cmsService } from "@/services/cmsService";

const CMSContext = createContext(null);

export function CMSProvider({ children }) {
  const [cms, setCms] = useState(DEFAULT_CMS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    cmsService.fetchContent().then((data) => {
      if (!active) return;
      setCms(data);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(async (nextCms) => {
    setCms(nextCms);
    await cmsService.saveContent(nextCms);
    return nextCms;
  }, []);

  const updateSection = useCallback(
    async (sectionKey, value) => {
      const next = {
        ...cms,
        [sectionKey]: typeof value === "function" ? value(cms[sectionKey]) : value,
      };
      return persist(next);
    },
    [cms, persist]
  );

  const patchSection = useCallback(
    async (sectionKey, partial) => {
      const next = {
        ...cms,
        [sectionKey]: {
          ...cms[sectionKey],
          ...partial,
        },
      };
      return persist(next);
    },
    [cms, persist]
  );

  const resetCMS = useCallback(async () => {
    const fresh = await cmsService.resetContent();
    setCms(fresh);
    return fresh;
  }, []);

  return (
    <CMSContext.Provider
      value={{
        cms,
        hydrated,
        persist,
        updateSection,
        patchSection,
        resetCMS,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  const ctx = useContext(CMSContext);
  if (!ctx) throw new Error("useCMS must be used within CMSProvider");
  return ctx;
}
