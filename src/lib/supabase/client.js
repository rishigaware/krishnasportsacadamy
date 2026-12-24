"use client";

import { createClient } from "@supabase/supabase-js";
import { isSupabaseClientConfigured } from "./config";

let browserClient = null;

/**
 * Browser Supabase client using public anon key only.
 * Returns null gracefully when Supabase env vars are not yet configured.
 */
export function getSupabaseBrowserClient() {
  if (!isSupabaseClientConfigured()) return null;
  if (!browserClient) {
    browserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
  }
  return browserClient;
}
