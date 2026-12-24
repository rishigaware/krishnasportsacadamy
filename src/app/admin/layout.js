"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminTopbar } from "@/components/layout/AdminTopbar";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password"];
const SUPER_ADMIN_ONLY_PATHS = [
  "/admin/cms",
  "/admin/theme",
  "/admin/profile",
  "/admin/change-password",
  "/admin/account-migration",
  "/admin/admins",
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isSuperAdmin, hydrated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthPage = PUBLIC_ADMIN_PATHS.includes(pathname);
  const isRestrictedForBasicAdmin =
    !isSuperAdmin &&
    SUPER_ADMIN_ONLY_PATHS.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    );

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated && !isAuthPage) {
      router.replace("/admin/login");
    }
  }, [hydrated, isAuthenticated, isAuthPage, router]);

  if (isAuthPage) {
    return <div className="min-h-screen bg-slate-950">{children}</div>;
  }

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
        Verifying session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-start bg-slate-50/90 text-slate-900 font-sans">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <AdminTopbar onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {isRestrictedForBasicAdmin ? (
            <div className="max-w-lg mx-auto mt-12 bg-white rounded-2xl border border-amber-200 p-8 text-center shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Restricted Access</h2>
              <p className="text-sm text-slate-600">
                Your account has <strong>View-Only Admin</strong> access. Only the{" "}
                <strong>Super Admin</strong> can customize website content, themes,
                profile settings, passwords, or manage admins.
              </p>
              <Link
                href="/admin/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
              >
                <ArrowLeft className="w-4 h-4" /> Return to Dashboard
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
