"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Trash2,
  Power,
  Loader2,
  Eye,
  Lock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { authService } from "@/services/authService";
import { useToast } from "@/hooks";
import { Modal } from "@/components/common/Modal";
import { formatDateTime } from "@/utils/formatters";

export default function ManageAdminsPage() {
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [superAdminUsername, setSuperAdminUsername] = useState("superadmin");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add modal
  const [addOpen, setAddOpen] = useState(false);
  const [newForm, setNewForm] = useState({ username: "", displayName: "", password: "" });
  const [creating, setCreating] = useState(false);

  // Password reset modal
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await authService.listAdminUsers();
      setUsers(res.users || []);
      setSuperAdminUsername(res.superAdminUsername || "superadmin");
    } catch (err) {
      setError(
        err.message ||
          "Could not load admin users. Make sure the latest docs/google-apps-script.js is deployed as New version."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await authService.createAdminUser(newForm);
      setUsers((prev) => [...prev, created]);
      setAddOpen(false);
      setNewForm({ username: "", displayName: "", password: "" });
      showToast(`Basic admin '${created.username}' created.`, "success");
    } catch (err) {
      showToast(err.message || "Could not create admin.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === "disabled" ? "active" : "disabled";
    try {
      const updated = await authService.updateAdminUser(user.username, { status: nextStatus });
      setUsers((prev) => prev.map((u) => (u.username === user.username ? updated : u)));
      showToast(
        `'${user.username}' is now ${nextStatus === "active" ? "active" : "disabled"}.`,
        "info"
      );
    } catch (err) {
      showToast(err.message || "Could not update status.", "error");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetting(true);
    try {
      await authService.updateAdminUser(resetTarget.username, { newPassword: resetPassword });
      setResetTarget(null);
      setResetPassword("");
      showToast(`Password reset for '${resetTarget.username}'.`, "success");
    } catch (err) {
      showToast(err.message || "Could not reset password.", "error");
    } finally {
      setResetting(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete basic admin account '${user.username}'?`)) return;
    try {
      await authService.deleteAdminUser(user.username);
      setUsers((prev) => prev.filter((u) => u.username !== user.username));
      showToast(`Deleted '${user.username}'.`, "info");
    } catch (err) {
      showToast(err.message || "Could not delete admin.", "error");
    }
  };

  const activeCount = users.filter((u) => u.status === "active").length;
  const disabledCount = users.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Manage Admins</h2>
          <p className="text-sm text-slate-500">
            Create and manage view-only basic admin accounts. Stored securely in Google Sheets (<code>Admin_Users</code>).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition shrink-0"
        >
          <UserPlus className="w-4 h-4" /> Add Basic Admin
        </button>
      </div>

      {/* Super Admin Summary Card */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50/40 rounded-2xl border border-rose-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-slate-900">{superAdminUsername}</p>
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold uppercase tracking-wider">
                Super Admin
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Full control: CMS, Theme, Admissions actions, Account migration, and managing basic admins.
            </p>
          </div>
        </div>
        <Link
          href="/admin/change-password"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 shrink-0 transition"
        >
          <KeyRound className="w-3.5 h-3.5" /> Change Super Admin Password
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-slate-900">{users.length}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Basic Admins</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-600">{activeCount}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Active</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-slate-400">{disabledCount}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Disabled</p>
        </div>
      </div>

      {/* Basic Admin Permissions Banner */}
      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
        <Eye className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <span>
          <strong>Basic Admin Permissions (Enforced Server-Side):</strong> Can view the dashboard, admissions list, uploaded documents, notifications, and export CSVs.{" "}
          <strong>Cannot</strong> edit CMS, theme, profile, change password, or approve/reject/delete admissions.
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Display Name</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500 text-xs">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading admin users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500 text-sm">
                    No basic admins yet. Click <strong>Add Basic Admin</strong> to create a view-only user.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.username} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                      {u.username}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{u.displayName}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                        <Lock className="w-3 h-3" /> View Only
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.status === "active" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-semibold border border-slate-200">
                          <XCircle className="w-3 h-3" /> Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {u.updatedAt ? formatDateTime(u.updatedAt) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                          title={u.status === "active" ? "Disable user" : "Enable user"}
                        >
                          <Power className="w-3.5 h-3.5" />
                          {u.status === "active" ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(u);
                            setResetPassword("");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-700"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Password
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Basic Admin Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Basic Admin (View Only)"
        subtitle="Creates a read-only login stored with a salted scrypt hash in Google Sheets."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} autoComplete="off" className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              pattern="[a-zA-Z0-9._-]{3,32}"
              value={newForm.username}
              onChange={(e) => setNewForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))}
              placeholder="e.g. deskstaff"
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={newForm.displayName}
              onChange={(e) => setNewForm((f) => ({ ...f, displayName: e.target.value }))}
              placeholder="e.g. Front Desk Staff"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newForm.password}
              onChange={(e) => setNewForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-60"
            >
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create Admin
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password: ${resetTarget?.username || ""}`}
        subtitle="Sets a new salted scrypt password hash in Google Sheets immediately."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60"
            >
              {resetting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
