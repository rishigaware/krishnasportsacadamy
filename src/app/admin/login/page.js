"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, User, ArrowRight, Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuth, useCMS, useToast } from "@/hooks";
import { LogoMark } from "@/components/common/LogoMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, authConfigured, hydrated } = useAuth();
  const { cms } = useCMS();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace("/admin/dashboard");
    }
  }, [hydrated, isAuthenticated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const sess = await login({ username, password });
      showToast(
        sess.isSuperAdmin
          ? "Signed in as Super Admin."
          : "Signed in with View-Only Admin access.",
        "success"
      );
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950 text-white">
      <div className="hidden lg:flex relative flex-col justify-between p-12 overflow-hidden">
        <img
          src="/images/hero-martial-arts.jpg"
          alt="Krishna Sports Academy"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />

        <div className="relative z-10 flex items-center gap-3">
          <LogoMark logoUrl={cms.header.logoUrl} name={cms.header.academyName} size={42} />
          <div>
            <p className="font-bold text-lg tracking-wide uppercase">{cms.header.academyName}</p>
            <p className="text-xs text-amber-400 uppercase tracking-widest">Admin Console</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="text-4xl font-extrabold leading-tight">
            Manage Your Entire Academy From One Place.
          </h2>
          <p className="text-slate-300 leading-relaxed">
            View student admissions, track notifications, manage live CMS content, customize theme styles, and control admin access securely.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Krishna Sports Academy • Management Portal
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Website
          </Link>

          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold text-white">Admin Sign In</h1>
            <p className="text-sm text-slate-400">
              Sign in with your academy username and password to access the dashboard.
            </p>
          </div>

          {!authConfigured && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Sign-in service is currently unavailable. Please contact the academy administrator.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Enter username"
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <Link
                  href="/admin/forgot-password"
                  className="text-xs text-rose-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Enter password"
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-10 pr-11 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
