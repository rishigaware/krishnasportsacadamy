"use client";

import { useState } from "react";
import { Save, RotateCcw } from "lucide-react";
import { useAuth, useAdmissions, useCMS, useTheme, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";

export default function AdminProfilePage() {
  const { user, updateProfile } = useAuth();
  const { resetAdmissions } = useAdmissions();
  const { resetCMS } = useCMS();
  const { resetTheme } = useTheme();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    role: user?.role || "",
    email: user?.email || "",
    phone: user?.phone || "",
    department: user?.department || "",
    avatar: user?.avatar || "",
  });

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile(form);
    showToast("Demo admin profile updated.", "success");
  };

  const handleResetAllDemo = async () => {
    if (!window.confirm("Reset all CMS content, theme settings, and mock admissions back to defaults?")) return;
    await Promise.all([resetCMS(), resetTheme(), resetAdmissions()]);
    showToast("All demo data reset to default values.", "info");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admin Profile</h2>
        <p className="text-sm text-slate-500">Update demonstration administrator details stored locally.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-sm">
        <ImageUploadField
          label="Profile Avatar"
          value={form.avatar}
          onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Role</label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Profile
        </button>
      </form>

      <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-rose-900">Reset All Demo Data</h3>
          <p className="text-xs text-rose-700 mt-0.5">
            Restore CMS content, custom theme, and mock admissions to factory defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetAllDemo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 transition"
        >
          <RotateCcw className="w-4 h-4" /> Reset Everything
        </button>
      </div>
    </div>
  );
}
