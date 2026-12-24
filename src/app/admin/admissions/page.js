"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Download,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Save,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { useAdmissions, useAuth, useToast } from "@/hooks";
import { ADMISSION_STATUSES } from "@/config/appConfig";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { formatDate, formatDateTime, formatFileSize } from "@/utils/formatters";
import { exportAdmissionsToCSV } from "@/utils/csvExport";

function AdmissionsManagerContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const {
    admissions,
    updateAdmissionStatus,
    updateAdmissionNotes,
    deleteAdmission,
    refreshAdmissions,
  } = useAdmissions();
  const { isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState(initialQuery);
  const [courseFilter, setCourseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return admissions.filter((item) => {
      if (q) {
        const match =
          item.studentName.toLowerCase().includes(q) ||
          item.applicationId.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (courseFilter !== "All" && item.course !== courseFilter) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;

      if (dateFilter !== "all") {
        const ts = new Date(item.submittedAt).getTime();
        const diffDays = (now - ts) / (1000 * 60 * 60 * 24);
        if (dateFilter === "today" && diffDays > 1) return false;
        if (dateFilter === "7d" && diffDays > 7) return false;
        if (dateFilter === "30d" && diffDays > 30) return false;
      }
      return true;
    });
  }, [admissions, search, courseFilter, statusFilter, dateFilter]);

  const activeRecord = useMemo(
    () => admissions.find((a) => a.id === selectedId) || null,
    [admissions, selectedId]
  );

  const openDetails = (record) => {
    setSelectedId(record.id);
    setNoteDraft(record.internalNotes || "");
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAdmissions();
      showToast("Admissions refreshed.", "info");
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    if (!isSuperAdmin) return;
    try {
      await updateAdmissionStatus(id, status);
      showToast(`Application marked as ${status}.`, "success");
    } catch (err) {
      showToast(err.message || "Failed to update status.", "error");
    }
  };

  const handleSaveNotes = async () => {
    if (!activeRecord || !isSuperAdmin) return;
    try {
      await updateAdmissionNotes(activeRecord.id, noteDraft);
      showToast("Internal notes saved.", "success");
    } catch (err) {
      showToast(err.message || "Failed to save notes.", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) return;
    if (!window.confirm("Permanently delete this admission record from Google Sheets?")) return;
    try {
      await deleteAdmission(id);
      if (selectedId === id) setSelectedId(null);
      showToast("Admission record deleted.", "info");
    } catch (err) {
      showToast(err.message || "Failed to delete admission.", "error");
    }
  };

  const handleExport = () => {
    exportAdmissionsToCSV(filtered);
    showToast(`Exported ${filtered.length} admissions to CSV.`, "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isSuperAdmin ? "Admission Management" : "Admissions Directory"}
          </h2>
          <p className="text-sm text-slate-500">
            {isSuperAdmin
              ? "Review live student applications, inspect uploaded documents, update statuses, and export CSV reports."
              : "View-only access to student applications, uploaded documents, and CSV exports."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Download className="w-4 h-4" /> Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, phone..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-rose-500"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Courses</option>
          <option value="Karate">Karate</option>
          <option value="Taekwondo">Taekwondo</option>
          <option value="Both">Both</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          {ADMISSION_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Dates</option>
          <option value="today">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">Application ID</th>
                <th className="px-5 py-3.5">Course</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    No matching admissions found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {item.studentName}
                      <span className="block text-xs font-normal text-slate-500">{item.email}</span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {item.applicationId}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700">{item.course}</td>
                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{item.phone}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs whitespace-nowrap">
                      {formatDate(item.submittedAt)}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        {isSuperAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.id, "Approved")}
                              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              title="Approve"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.id, "Rejected")}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(activeRecord)}
        onClose={() => setSelectedId(null)}
        title={activeRecord ? activeRecord.studentName : ""}
        subtitle={activeRecord ? `${activeRecord.applicationId} • Submitted ${formatDateTime(activeRecord.submittedAt)}` : ""}
        maxWidth="max-w-3xl"
      >
        {activeRecord && (
          <div className="space-y-6">
            {/* Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-slate-500">Status:</span>
                <StatusBadge status={activeRecord.status} />
              </div>
              {isSuperAdmin ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(activeRecord.id, "Approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(activeRecord.id, "Under Review")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
                  >
                    <Clock className="w-3.5 h-3.5" /> Mark Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(activeRecord.id, "Rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Eye className="w-3.5 h-3.5" /> View-only access
                </span>
              )}
            </div>

            {/* Record Metadata */}
            {(activeRecord.sheetTab || activeRecord.driveFolderUrl) && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                <span>
                  <strong>Course Tab:</strong> {activeRecord.sheetTab || activeRecord.course}
                </span>
                {activeRecord.driveFolderUrl && (
                  <a
                    href={activeRecord.driveFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                  >
                    Open Application Folder <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {[
                { label: "Course", value: activeRecord.course },
                { label: "Preferred Batch", value: activeRecord.preferredBatch || "Not specified" },
                { label: "Date of Birth", value: formatDate(activeRecord.dateOfBirth) },
                { label: "Gender", value: activeRecord.gender },
                { label: "Parent / Guardian", value: activeRecord.parentName },
                { label: "Phone", value: activeRecord.phone },
                { label: "Alt Phone", value: activeRecord.altPhone || "—" },
                { label: "Email", value: activeRecord.email },
                { label: "Experience", value: activeRecord.experience || "None" },
                { label: "Medical Info", value: activeRecord.medicalInfo || "None" },
              ].map((row) => (
                <div key={row.label} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{row.label}</p>
                  <p className="font-medium text-slate-900 mt-0.5">{row.value}</p>
                </div>
              ))}
              <div className="sm:col-span-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Address</p>
                <p className="font-medium text-slate-900 mt-0.5">{activeRecord.address}</p>
              </div>
              {activeRecord.message && (
                <div className="sm:col-span-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Applicant Message</p>
                  <p className="text-slate-700 mt-0.5">{activeRecord.message}</p>
                </div>
              )}
            </div>

            {/* Uploaded Documents */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Uploaded Documents ({(activeRecord.documents || []).length})
              </h4>
              {(activeRecord.documents || []).length === 0 ? (
                <p className="text-xs text-slate-500 italic">No documents attached.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {activeRecord.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white">
                      {doc.url && doc.type?.startsWith("image/") ? (
                        <img src={doc.url} alt={doc.name} className="w-14 h-14 rounded object-cover border shrink-0" />
                      ) : (
                        <div className="w-14 h-14 rounded bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900">{doc.label}</p>
                        <p className="text-xs text-slate-600 truncate">{doc.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {doc.size > 0 && (
                            <span className="text-[11px] text-slate-400">{formatFileSize(doc.size)}</span>
                          )}
                          {doc.url && (
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
                            >
                              Open File <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Internal Notes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                readOnly={!isSuperAdmin}
                value={isSuperAdmin ? noteDraft : activeRecord.internalNotes || ""}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={
                  isSuperAdmin
                    ? "Add trial class feedback, uniform size, follow-up reminder..."
                    : "No internal notes recorded."
                }
                className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none ${
                  isSuperAdmin ? "focus:border-rose-500" : "bg-slate-50 text-slate-600"
                }`}
              />
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  <Save className="w-3.5 h-3.5" /> Save Notes
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminAdmissionsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500 p-8">Loading admissions...</div>}>
      <AdmissionsManagerContent />
    </Suspense>
  );
}
