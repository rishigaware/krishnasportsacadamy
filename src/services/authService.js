import { storageService } from "./storageService";
import { APP_CONFIG } from "@/config/appConfig";
import { MOCK_ADMIN_PROFILE } from "@/mock/mockAdmin";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";

function mapSupabaseUser(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    name: meta.name || user.email?.split("@")[0] || "Academy Admin",
    role: meta.role || "Academy Administrator",
    email: user.email,
    phone: meta.phone || "",
    department: meta.department || "Operations & Admissions",
    avatar: meta.avatar || "/images/instructor-karate.jpg",
    lastLogin: user.last_sign_in_at || new Date().toISOString(),
  };
}

/**
 * Auth service:
 * - Uses REAL Supabase Auth when NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 * - Falls back gracefully to frontend mock demo auth when Supabase is not yet configured.
 */
export const authService = {
  isLiveAuth() {
    return isSupabaseClientConfigured();
  },

  async getSessionAsync() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (!data?.session?.user) return null;
      return {
        authenticated: true,
        mode: "supabase",
        user: mapSupabaseUser(data.session.user),
      };
    }
    return storageService.get(APP_CONFIG.storageKeys.authSession, null);
  },

  getSession() {
    return storageService.get(APP_CONFIG.storageKeys.authSession, null);
  },

  getProfile() {
    return storageService.get(APP_CONFIG.storageKeys.adminProfile, structuredClone(MOCK_ADMIN_PROFILE));
  },

  async login({ email, password }) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message || "Invalid email or password.");
      return {
        authenticated: true,
        mode: "supabase",
        user: mapSupabaseUser(data.user),
      };
    }

    // Fallback mock demo login (only when Supabase is not configured)
    await new Promise((r) => setTimeout(r, 450));
    if (!email || !password || password.length < 4) {
      throw new Error("Please enter a valid demo email and a password of at least 4 characters.");
    }
    const profile = this.getProfile();
    const session = {
      authenticated: true,
      mode: "mock-demo",
      user: {
        ...profile,
        email,
        lastLogin: new Date().toISOString(),
      },
    };
    storageService.set(APP_CONFIG.storageKeys.authSession, session);
    return session;
  },

  async logout() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }
    storageService.remove(APP_CONFIG.storageKeys.authSession);
  },

  async updateProfile(updates) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          name: updates.name,
          role: updates.role,
          phone: updates.phone,
          department: updates.department,
          avatar: updates.avatar,
        },
      });
      if (error) throw new Error(error.message || "Failed to update profile.");
      return mapSupabaseUser(data.user);
    }

    const nextProfile = { ...this.getProfile(), ...updates };
    storageService.set(APP_CONFIG.storageKeys.adminProfile, nextProfile);
    const session = this.getSession();
    if (session) {
      storageService.set(APP_CONFIG.storageKeys.authSession, {
        ...session,
        user: { ...session.user, ...updates },
      });
    }
    return nextProfile;
  },

  async requestPasswordReset(email) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/admin/change-password` : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw new Error(error.message);
      return { ok: true, message: "Password reset link emailed. Please check your inbox." };
    }
    await new Promise((r) => setTimeout(r, 450));
    return { ok: true, message: "Demo simulation: no email was sent because Supabase is not configured." };
  },

  async changePassword({ currentPassword, newPassword }) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message || "Failed to update password.");
      return { ok: true, message: "Password updated successfully in Supabase Auth." };
    }
    await new Promise((r) => setTimeout(r, 450));
    return { ok: true, message: "Demo simulation complete. Password was not stored in browser storage." };
  },
};
