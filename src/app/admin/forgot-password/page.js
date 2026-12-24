"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { authService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await authService.requestPasswordReset(email);
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>

        {sent ? (
          <div className="text-center space-y-3 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h1 className="text-xl font-bold">Reset Simulation Complete</h1>
            <p className="text-sm text-slate-400">
              In a live backend environment, a password reset link would be sent to <strong>{email}</strong>. No email was actually dispatched in this demo.
            </p>
            <Link
              href="/admin/login"
              className="inline-block mt-3 px-6 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-sm font-semibold"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold">Forgot Password</h1>
              <p className="text-sm text-slate-400 mt-1">
                Mock password recovery screen for frontend demonstration.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin-demo@krishnasportsacademy.local"
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Reset Link (Demo)
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
