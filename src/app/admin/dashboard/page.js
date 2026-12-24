"use client";

import Link from "next/link";
import {
  Users,
  UserPlus,
  Clock,
  CheckCircle2,
  XCircle,
  BookOpen,
  Image as ImageIcon,
  Palette,
  FileEdit,
  ArrowRight,
  Download,
  Eye,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAdmissions, useAuth, useCMS, useToast } from "@/hooks";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_MONTHLY_CHART_DATA } from "@/mock/mockAdmissions";
import { formatDate, formatDateTime } from "@/utils/formatters";
import { exportAdmissionsToCSV } from "@/utils/csvExport";

const PIE_COLORS = ["#BFDBFE", "#FDE68A", "#A7F3D0", "#FECDD3"];

export default function AdminDashboardPage() {
  const { admissions, activities } = useAdmissions();
  const { isSuperAdmin } = useAuth();
  const { cms } = useCMS();
  const { showToast } = useToast();

  const stats = {
    total: admissions.length,
    newCount: admissions.filter((a) => a.status === "New").length,
    pending: admissions.filter((a) => a.status === "Under Review").length,
    approved: admissions.filter((a) => a.status === "Approved").length,
    rejected: admissions.filter((a) => a.status === "Rejected").length,
    courses: (cms.courses || []).length,
    gallery: (cms.gallery?.images || []).length,
  };

  const pieData = [
    { name: "New", value: stats.newCount },
    { name: "Under Review", value: stats.pending },
    { name: "Approved", value: stats.approved },
    { name: "Rejected", value: stats.rejected },
  ].filter((d) => d.value > 0);

  const statCards = [
    { label: "Total Admissions", value: stats.total, icon: Users, color: "bg-slate-100 text-slate-700 border border-slate-200" },
    { label: "New Admissions", value: stats.newCount, icon: UserPlus, color: "bg-blue-50 text-blue-600 border border-blue-200/70" },
    { label: "Pending Review", value: stats.pending, icon: Clock, color: "bg-amber-50 text-amber-600 border border-amber-200/70" },
    { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600 border border-emerald-200/70" },
    { label: "Rejected", value: stats.rejected, icon: XCircle, color: "bg-rose-50 text-rose-600 border border-rose-200/70" },
    { label: "Total Courses", value: stats.courses, icon: BookOpen, color: "bg-indigo-50 text-indigo-600 border border-indigo-200/70" },
    { label: "Gallery Images", value: stats.gallery, icon: ImageIcon, color: "bg-teal-50 text-teal-600 border border-teal-200/70" },
  ];

  const handleExport = () => {
    exportAdmissionsToCSV(admissions);
    showToast("Exported admission data to CSV.", "success");
  };

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50/40 rounded-2xl border border-rose-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rose-600 mb-1">
            Krishna Sports Academy
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Academy Overview</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {isSuperAdmin
              ? "Live snapshot of admissions, content assets, and recent academy activity."
              : "View-only overview of student admissions, notifications, and academy stats."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isSuperAdmin ? (
            <>
              <Link
                href="/admin/cms"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow-sm transition"
              >
                <FileEdit className="w-4 h-4" /> Edit Website CMS
              </Link>
              <Link
                href="/admin/theme"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition"
              >
                <Palette className="w-4 h-4" /> Customize Theme
              </Link>
            </>
          ) : (
            <Link
              href="/admin/admissions"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shadow-sm transition"
            >
              <Eye className="w-4 h-4" /> View Admissions
            </Link>
          )}
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-sm hover:shadow-md hover:border-slate-300/80 transition"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900 leading-none">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900">Admissions Trend by Discipline</h3>
              <p className="text-xs text-slate-500">Illustrative 6-month enrollment distribution</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_MONTHLY_CHART_DATA} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(241, 245, 249, 0.55)" }}
                  itemStyle={{ color: "#334155", fontWeight: 600 }}
                  labelStyle={{ color: "#0F172A", fontWeight: 700, marginBottom: 4 }}
                  contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 8px 24px rgba(15,23,42,0.08)", fontSize: 12 }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  formatter={(value) => <span style={{ color: "#475569", fontWeight: 500 }}>{value}</span>}
                />
                <Bar dataKey="Karate" fill="#FECDD3" stroke="#FDA4AF" strokeWidth={1} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Taekwondo" fill="#BFDBFE" stroke="#93C5FD" strokeWidth={1} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Both" fill="#FDE68A" stroke="#FCD34D" strokeWidth={1} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col">
          <h3 className="font-bold text-slate-900">Application Status Mix</h3>
          <p className="text-xs text-slate-500 mb-2">Live breakdown from current records</p>
          <div className="h-64 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={4}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  itemStyle={{ color: "#334155", fontWeight: 600 }}
                  contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 8px 24px rgba(15,23,42,0.08)", fontSize: 12 }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span style={{ color: "#475569", fontWeight: 500 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Admissions + Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Recent Admissions</h3>
            <Link
              href="/admin/admissions"
              className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
            >
              {isSuperAdmin ? "Manage All" : "View All"} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">App ID</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500 text-xs">
                      No admissions found yet.
                    </td>
                  </tr>
                ) : (
                  admissions.slice(0, 5).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-3 font-semibold text-slate-900">{item.studentName}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">{item.applicationId}</td>
                      <td className="px-5 py-3 text-slate-600">{item.course}</td>
                      <td className="px-5 py-3 text-slate-500 text-xs whitespace-nowrap">{formatDate(item.submittedAt)}</td>
                      <td className="px-5 py-3"><StatusBadge status={item.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="font-bold text-slate-900">Recent Activity</h3>
          <div className="space-y-4">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500">No recent activity yet.</p>
            ) : (
              activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex gap-3">
                  <span className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{act.title}</p>
                    <p className="text-xs text-slate-500 leading-snug mt-0.5">{act.detail}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{formatDateTime(act.timestamp)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
