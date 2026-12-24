"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileEdit,
  Palette,
  UserCircle,
  KeyRound,
  ArrowRightLeft,
  ShieldCheck,
  LogOut,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useAuth, useCMS, useAdmissions } from "@/hooks";
import { LogoMark } from "@/components/common/LogoMark";

const NAV_GROUPS = [
  {
    title: "Overview",
    superOnly: false,
    links: [
      { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/admissions", label: "Admissions", icon: Users, showBadge: true },
    ],
  },
  {
    title: "Website",
    superOnly: true,
    links: [
      { href: "/admin/cms", label: "Website CMS", icon: FileEdit },
      { href: "/admin/theme", label: "Theme Customizer", icon: Palette },
    ],
  },
  {
    title: "Account & Access",
    superOnly: true,
    links: [
      { href: "/admin/admins", label: "Manage Admins", icon: ShieldCheck },
      { href: "/admin/profile", label: "Admin Profile", icon: UserCircle },
      { href: "/admin/change-password", label: "Change Password", icon: KeyRound },
      { href: "/admin/account-migration", label: "Account & Switch", icon: ArrowRightLeft },
    ],
  },
];

export function AdminSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const { logout, isSuperAdmin } = useAuth();
  const { cms } = useCMS();
  const { admissions } = useAdmissions();
  const newCount = admissions.filter((a) => a.status === "New").length;

  const visibleGroups = NAV_GROUPS.filter((g) => !g.superOnly || isSuperAdmin);
  const roleLabel = isSuperAdmin ? "Super Admin" : "View-Only Admin";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, setMobileOpen]);

  const renderLinks = (isMobile = false) => (
    <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
      {visibleGroups.map((group) => (
        <div key={group.title} className="space-y-1">
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {group.title}
            </p>
          )}
          {group.links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobile && setMobileOpen(false)}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-rose-50 text-rose-700 font-semibold border border-rose-200/70 shadow-sm shadow-rose-100/60"
                    : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-rose-600" />
                )}
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition ${
                    active ? "text-rose-600" : "text-slate-400"
                  }`}
                />
                {(!collapsed || isMobile) && (
                  <span className="truncate flex-1">{item.label}</span>
                )}
                {(!collapsed || isMobile) && item.showBadge && newCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-600 text-white">
                    {newCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const renderFooter = (isMobile = false) => (
    <div className="p-3 border-t border-slate-200/80 bg-slate-50/70 space-y-1.5">
      <Link
        href="/"
        onClick={() => isMobile && setMobileOpen(false)}
        className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition"
        title={collapsed && !isMobile ? "View Public Site" : undefined}
      >
        <ExternalLink className="w-4 h-4 shrink-0 text-slate-400" />
        {(!collapsed || isMobile) && <span>View Public Site</span>}
      </Link>
      <button
        type="button"
        onClick={logout}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200/70 transition"
        title={collapsed && !isMobile ? "Sign Out" : undefined}
      >
        <LogOut className="w-4 h-4 shrink-0" />
        {(!collapsed || isMobile) && <span>Sign Out</span>}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar — Fixed/Sticky, Clean Light White */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 lg:h-screen flex-col bg-white text-slate-800 border-r border-slate-200/90 shadow-sm transition-all duration-200 shrink-0 ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200/80 bg-gradient-to-r from-rose-50/60 to-white">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <LogoMark logoUrl={cms.header.logoUrl} name={cms.header.academyName} size={34} />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 truncate tracking-tight">
                  KSA Admin
                </p>
                <p
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isSuperAdmin ? "text-rose-600" : "text-slate-500"
                  }`}
                >
                  {roleLabel}
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderLinks(false)}
        {renderFooter(false)}
      </aside>

      {/* Mobile Drawer — Fixed Full Height, Clean Light White */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex h-dvh">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw] bg-white text-slate-800 flex flex-col z-10 shadow-2xl border-r border-slate-200">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-rose-50/70 to-white">
              <div className="flex items-center gap-2.5">
                <LogoMark logoUrl={cms.header.logoUrl} name={cms.header.academyName} size={34} />
                <div>
                  <p className="text-sm font-extrabold text-slate-900">KSA Admin</p>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isSuperAdmin ? "text-rose-600" : "text-slate-500"
                    }`}
                  >
                    {roleLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderLinks(true)}
            {renderFooter(true)}
          </aside>
        </div>
      )}
    </>
  );
}
