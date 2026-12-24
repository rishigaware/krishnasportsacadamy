"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, Loader2, Copy, Check } from "lucide-react";
import { authService } from "@/services/authService";
import { useToast } from "@/hooks";

export default function ChangePasswordPage() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedHash, setGeneratedHash] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setGeneratedHash("");
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.changePassword({ currentPassword, newPassword });
      setGeneratedHash(res.generatedHash || "");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(res.message, "success");
    } catch (err) {
      setError(err.message || "Could not verify password.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Change Super Admin Password</h2>
        <p className="text-sm text-slate-500">
          Verify your current password and generate a salted <code>scrypt</code> hash for Vercel.
        </p>
      </div>

      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          Passwords are <strong>never</strong> stored inside Google Sheets or browser storage. Rotating credentials updates <code>ADMIN_PASSWORD_HASH</code> in Vercel Environment Variables.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">New Password (8+ chars)</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          Generate Secure Hash
        </button>
      </form>

      {generatedHash && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Paste Into Vercel Env Var: <code>ADMIN_PASSWORD_HASH</code>
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 bg-white border border-emerald-200 rounded-lg px-3 py-2 text-[11px] break-all">
              {generatedHash}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
              aria-label="Copy hash"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-emerald-700">
            Save in <strong>Vercel → Environment Variables</strong> (remove plain <code>ADMIN_PASSWORD</code>) and redeploy.
          </p>
        </div>
      )}
    </div>
  );
}
