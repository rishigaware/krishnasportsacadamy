"use client";

import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Mail,
  FileSpreadsheet,
  FolderOpen,
  ShieldCheck,
  FileCode2,
} from "lucide-react";
import apiClient from "@/services/apiClient";
import { useToast } from "@/hooks";
import { ACCOUNT_CONFIG } from "@/config/accountConfig";

const QUICK_SWITCH_STEPS = [
  {
    id: "q1",
    title: "Update Email Variables in Vercel",
    detail:
      "Go to Vercel -> Settings -> Environment Variables and change both CONTACT_RECIPIENT_EMAIL and ADMIN_EMAIL to the new email address (Production checked).",
  },
  {
    id: "q2",
    title: "Share Existing Sheet & Drive Folder",
    detail:
      "In Google Sheets & Google Drive, click Share and add the new email as Editor so they can view rows and student documents.",
  },
  {
    id: "q3",
    title: "Redeploy on Vercel",
    detail:
      "Go to Deployments -> three-dot menu on latest deployment -> Redeploy. No code edits required.",
  },
];

const FULL_MIGRATION_STEPS = [
  {
    id: "f1",
    title: "Share & Copy the Google Sheet",
    detail:
      "Share the current spreadsheet with the NEW Gmail account as Editor. Sign into the NEW Gmail, open the Sheet, and click File -> Make a copy. This transfers all 8 tabs and existing data.",
  },
  {
    id: "f2",
    title: "Paste & Update Google Apps Script",
    detail:
      "Inside the COPIED Sheet, open Extensions -> Apps Script. Paste docs/google-apps-script.js into Code.gs and change line 28: var RECIPIENT_EMAIL = \"new-email@gmail.com\";",
  },
  {
    id: "f3",
    title: "Create Drive Folders & Verify Tabs",
    detail:
      "In the Apps Script toolbar dropdown, select setupFoldersAndTabs and click Run. Approve permissions once — it builds the fresh Krishna Sports Academy - Submissions folder tree in the new Drive.",
  },
  {
    id: "f4",
    title: "Deploy New Web App (/exec URL)",
    detail:
      "Click Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone). Copy the brand-new /exec URL.",
  },
  {
    id: "f5",
    title: "Update Vercel Environment Variables & Redeploy",
    detail:
      "Replace GOOGLE_SHEETS_WEBHOOK_URL, CONTACT_RECIPIENT_EMAIL, ADMIN_EMAIL (and optionally ADMIN_PASSWORD / ADMIN_SESSION_SECRET) in Vercel, then click Redeploy.",
  },
  {
    id: "f6",
    title: "Move Old Drive Files (Optional)",
    detail:
      "Download Krishna Sports Academy - Submissions/ from the old Drive and upload it into the new Gmail's Drive to archive past student documents.",
  },
  {
    id: "f7",
    title: "Update Default Config File (Optional, in Git)",
    detail:
      "Open src/config/accountConfig.js and update defaultEmail & defaultSheetId so your Git defaults match the new Gmail account.",
  },
];

export default function AccountMigrationPage() {
  const { showToast } = useToast();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [health, setHealth] = useState(null);
  const [mode, setMode] = useState("full");
  const [checkedSteps, setCheckedSteps] = useState({});
  const [copiedKey, setCopiedKey] = useState("");

  const loadInfo = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get("/api/admin/account-info", { baseURL: "" });
      if (data?.ok) setInfo(data);
    } catch (err) {
      showToast(err.message || "Could not load account configuration.", "error");
    } finally {
      setLoading(false);
    }
  };

  const runHealthCheck = async () => {
    setChecking(true);
    try {
      const { data } = await apiClient.get("/api/health", { baseURL: "" });
      setHealth(data);
      showToast("Live connection check completed.", "success");
    } catch (err) {
      showToast(err.message || "Health check failed.", "error");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    loadInfo();
    runHealthCheck();
  }, []);

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      showToast(`${label} copied!`, "success");
      setTimeout(() => setCopiedKey(""), 1800);
    } catch {
      showToast("Could not copy to clipboard.", "error");
    }
  };

  const envTemplate = `NEXT_PUBLIC_APP_NAME="Krishna Sports Academy"
NEXT_PUBLIC_SITE_URL=${info?.siteUrl || ACCOUNT_CONFIG.defaultSiteUrl}
NEXT_PUBLIC_API_BASE_URL=/api

ADMIN_EMAIL=new-email@gmail.com
ADMIN_PASSWORD=your-new-strong-password
ADMIN_SESSION_SECRET=replace-with-random-32-plus-char-secret

CONTACT_RECIPIENT_EMAIL=new-email@gmail.com
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_NEW_SCRIPT_ID/exec
SEND_EMAIL_VIA_APPS_SCRIPT=true`;

  const activeSteps = mode === "quick" ? QUICK_SWITCH_STEPS : FULL_MIGRATION_STEPS;
  const doneCount = activeSteps.filter((s) => checkedSteps[s.id]).length;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-sky-50/50 rounded-2xl border border-rose-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rose-600 mb-1 flex items-center gap-1.5">
            <ArrowRightLeft className="w-3.5 h-3.5" /> Single Source of Truth
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Account &amp; Switch Guide
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            See every connected Google resource and follow step-by-step instructions to move everything to another Gmail account cleanly.
          </p>
        </div>
        <button
          type="button"
          onClick={runHealthCheck}
          disabled={checking}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 shadow-sm shrink-0 transition"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
          Test Live Connection
        </button>
      </div>

      {/* Connected Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Email Alerts &amp; Login
          </p>
          <p className="text-sm font-bold text-slate-900 break-all">
            {loading ? "Loading..." : info?.recipientEmail || ACCOUNT_CONFIG.defaultEmail}
          </p>
          <p className="text-[11px] text-slate-500">
            Env: <code>CONTACT_RECIPIENT_EMAIL</code> / <code>ADMIN_EMAIL</code>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Google Sheet Database
          </p>
          <div className="flex items-center justify-between gap-2">
            <a
              href={info?.sheetUrl || ACCOUNT_CONFIG.defaultSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              Open Spreadsheet <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => copyText("Sheet ID", info?.sheetId || ACCOUNT_CONFIG.defaultSheetId)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
              title="Copy Sheet ID"
            >
              {copiedKey === "Sheet ID" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 truncate">
            {(info?.sheetTabs || ACCOUNT_CONFIG.sheetTabs).length} tabs active
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center">
            <FolderOpen className="w-4 h-4" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Google Drive Root Folder
          </p>
          <p className="text-xs font-bold text-slate-900">
            {info?.driveRootFolderName || ACCOUNT_CONFIG.driveRootFolderName}
          </p>
          <p className="text-[11px] text-slate-500">
            {(info?.driveSubfolders || ACCOUNT_CONFIG.driveSubfolders).length} organized subfolders
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
            <FileCode2 className="w-4 h-4" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Central Code Config
          </p>
          <p className="text-xs font-mono font-bold text-slate-900 break-all">
            {info?.configFilePath || "src/config/accountConfig.js"}
          </p>
          <p className="text-[11px] text-slate-500">
            Single place for defaults in code
          </p>
        </div>
      </div>

      {/* Live Health Bar */}
      {health && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5 mr-1">
            <ShieldCheck className="w-4 h-4 text-slate-400" /> Live Status:
          </span>
          {[
            { label: "Google Sheets Bridge", ok: health.sheetsConfigured },
            { label: "Super Admin Auth", ok: health.adminAuthConfigured },
            { label: "Email Recipient", ok: health.recipientConfigured },
          ].map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                item.ok
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {item.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {item.label}: {item.ok ? "Connected" : "Needs Setup"}
            </span>
          ))}
        </div>
      )}

      {/* Migration Steps */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("full")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                mode === "full"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Full Account Move (5 mins)
            </button>
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                mode === "quick"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Email &amp; Login Only (30 sec)
            </button>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Progress: {doneCount} / {activeSteps.length} completed
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-3">
          {activeSteps.map((step, idx) => {
            const done = Boolean(checkedSteps[step.id]);
            return (
              <label
                key={step.id}
                className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition ${
                  done
                    ? "bg-emerald-50/60 border-emerald-200"
                    : "bg-slate-50/70 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() =>
                    setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                  }
                  className="mt-1 w-4 h-4 accent-emerald-600 shrink-0"
                />
                <div className="space-y-1">
                  <p className={`text-sm font-bold ${done ? "line-through text-emerald-800" : "text-slate-900"}`}>
                    {idx + 1}. {step.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Tabs & Drive Folders + Copy-Paste Env Template */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900">Ready-to-Paste Vercel Env Template</h3>
              <p className="text-xs text-slate-500">
                Paste into <strong>Vercel → Settings → Environment Variables</strong> when switching accounts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText("Env template", envTemplate)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 transition"
            >
              {copiedKey === "Env template" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              Copy Template
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
            {envTemplate}
          </pre>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="font-bold text-slate-900">Sheet Tabs ({ACCOUNT_CONFIG.sheetTabs.length})</h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ACCOUNT_CONFIG.sheetTabs.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100">
            <h3 className="font-bold text-slate-900">Drive Subfolders ({ACCOUNT_CONFIG.driveSubfolders.length})</h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ACCOUNT_CONFIG.driveSubfolders.map((f) => (
                <span key={f} className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold text-sky-700">
                  {f}
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
            Active webhook hint:{" "}
            <code className="text-[11px] break-all">{info?.webhookHint || "Not configured"}</code>
          </p>
        </div>
      </div>
    </div>
  );
}
