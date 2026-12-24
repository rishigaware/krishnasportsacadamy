"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminTopbar } from "@/components/layout/AdminTopbar";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password"];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, hydrated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthPage = PUBLIC_ADMIN_PATHS.includes(pathname);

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
        Verifying Super Admin session...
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
          {children}
        </main>
      </div>
    </div>
  );
}
