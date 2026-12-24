"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  ChevronRight,
  UserCircle,
  KeyRound,
  ShieldCheck,
  Eye,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAuth, useAdmissions } from "@/hooks";
import { formatDateTime } from "@/utils/formatters";

const ROUTE_LABELS = {
  dashboard: "Dashboard",
  admissions: "Admissions",
  cms: "Website CMS",
  theme: "Theme Customizer",
  admins: "Manage Admins",
  profile: "Admin Profile",
  "change-password": "Change Password",
  "account-migration": "Account & Switch Guide",
};

export function AdminTopbar({ onOpenMobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isSuperAdmin } = useAuth();
  const { activities, admissions } = useAdmissions();

  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const newCount = admissions.filter((a) => a.status === "New").length;

  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const segment = pathname.split("/")[2] || "dashboard";
  const pageTitle = ROUTE_LABELS[segment] || "Dashboard";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/admin/admissions?q=${encodeURIComponent(query.trim())}`);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/admin/dashboard" className="hover:text-slate-900">
              Admin
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-medium text-slate-900 truncate">{pageTitle}</span>
          </div>
          <h1 className="text-base font-bold text-slate-900 leading-tight truncate hidden sm:block">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search admissions..."
            className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-500/15 w-56 lg:w-64 transition"
          />
        </form>

        {!isSuperAdmin && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
            <Eye className="w-3.5 h-3.5" />
            View Only
          </span>
        )}

        <Link
          href="/"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Live Site
        </Link>

        {/* Notifications (available to both Super Admin & View-Only Admin) */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {newCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-600 ring-2 ring-white" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Recent Activity</span>
                <span className="text-xs font-semibold text-rose-600">{newCount} New</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {activities.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-slate-500 text-center">No recent notifications.</p>
                ) : (
                  activities.slice(0, 8).map((act) => (
                    <div key={act.id} className="px-4 py-3 hover:bg-slate-50 transition">
                      <p className="text-xs font-semibold text-slate-900">{act.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{act.detail}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{formatDateTime(act.timestamp)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-slate-100 transition"
          >
            <img
              src={user?.avatar || "/images/instructor-karate.jpg"}
              alt={user?.name || "Admin"}
              className="w-8 h-8 rounded-full object-cover border border-slate-200"
            />
            <span className="hidden sm:block text-xs font-semibold text-slate-800 max-w-[110px] truncate">
              {user?.name || user?.username || "Admin"}
            </span>
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-40">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.name || user?.username}</p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.username || user?.email} • {isSuperAdmin ? "Super Admin" : "View Only"}
                </p>
              </div>
              {isSuperAdmin && (
                <>
                  <Link
                    href="/admin/admins"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <ShieldCheck className="w-4 h-4" /> Manage Admins
                  </Link>
                  <Link
                    href="/admin/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <UserCircle className="w-4 h-4" /> Profile
                  </Link>
                  <Link
                    href="/admin/change-password"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <KeyRound className="w-4 h-4" /> Change Password
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 border-t border-slate-100 mt-1"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
