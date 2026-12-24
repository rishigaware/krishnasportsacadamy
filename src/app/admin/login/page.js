"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, Mail, ArrowRight, Loader2, ArrowLeft } from "lucide-react";
import { useAuth, useCMS, useToast } from "@/hooks";
import { LogoMark } from "@/components/common/LogoMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLiveAuth, hydrated } = useAuth();
  const { cms } = useCMS();
  const { showToast } = useToast();

  const [email, setEmail] = useState(isLiveAuth ? "" : "admin-demo@krishnasportsacademy.local");
  const [password, setPassword] = useState(isLiveAuth ? "" : "demo1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLiveAuth) {
      setEmail("");
      setPassword("");
    }
  }, [isLiveAuth]);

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
      await login({ email, password });
      showToast(
        isLiveAuth ? "Signed in with Supabase Auth." : "Signed in to Demo Admin Dashboard.",
        "success"
      );
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950 text-white">
      {/* Left Brand Showcase */}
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
            <p className="text-xs text-amber-400 uppercase tracking-widest">Admin &amp; CMS Suite</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="text-4xl font-extrabold leading-tight">
            Control Every Pixel &amp; Application.
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Manage Karate &amp; Taekwondo courses, homepage content, gallery archives, global theme tokens, and student admissions from one unified console.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          {isLiveAuth ? "Secured by Supabase Auth & Postgres RLS" : "Frontend demonstration environment • No backend connected"}
        </p>
      </div>

      {/* Right Login Card */}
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
              {isLiveAuth
                ? "Sign in with your Supabase admin email & password to manage the live website."
                : "Enter any email and password (4+ chars) to launch the mock dashboard."}
            </p>
          </div>

          {!isLiveAuth && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Mock Auth Notice:</strong> Add <code>NEXT_PUBLIC_SUPABASE_URL</code> &amp; <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable real Supabase Auth and global live CMS updates.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                {isLiveAuth ? "Admin Email" : "Demo Email"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {isLiveAuth ? "Password" : "Demo Password"}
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
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500 transition"
                />
              </div>
            </div>

            {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              {loading ? "Signing In..." : "Enter Admin Dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
