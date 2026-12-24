"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Home,
  LayoutTemplate,
  Info,
  BookOpen,
  Image as ImageIcon,
  MessageSquareQuote,
  Phone,
  PanelBottom,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { HomepageEditor } from "@/components/admin/cms/HomepageEditor";
import { HeaderEditor } from "@/components/admin/cms/HeaderEditor";
import { AboutEditor } from "@/components/admin/cms/AboutEditor";
import { CoursesEditor } from "@/components/admin/cms/CoursesEditor";
import { GalleryEditor } from "@/components/admin/cms/GalleryEditor";
import { TestimonialsEditor } from "@/components/admin/cms/TestimonialsEditor";
import { ContactEditor } from "@/components/admin/cms/ContactEditor";
import { FooterEditor } from "@/components/admin/cms/FooterEditor";

const TABS = [
  { id: "homepage", label: "Homepage", icon: Home },
  { id: "header", label: "Header", icon: LayoutTemplate },
  { id: "about", label: "About Page", icon: Info },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "contact", label: "Contact", icon: Phone },
  { id: "footer", label: "Footer", icon: PanelBottom },
];

export default function AdminCMSPage() {
  const { resetCMS } = useCMS();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("homepage");
  const [resetKey, setResetKey] = useState(0);

  const handleReset = async () => {
    if (!window.confirm("Reset ALL CMS content back to the original default copy and images?")) return;
    await resetCMS();
    setResetKey((k) => k + 1);
    showToast("CMS content restored to defaults.", "info");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Website Content Management (CMS)</h2>
          <p className="text-sm text-slate-500">
            Changes save to Google Sheets and update every visitor on every device immediately.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="w-4 h-4" /> Preview Public Site
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="w-4 h-4" /> Reset CMS Defaults
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 flex gap-1.5 overflow-x-auto shadow-sm">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                active
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-rose-50/70 hover:text-rose-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Editor */}
      <div key={`${activeTab}-${resetKey}`} className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        {activeTab === "homepage" && <HomepageEditor />}
        {activeTab === "header" && <HeaderEditor />}
        {activeTab === "about" && <AboutEditor />}
        {activeTab === "courses" && <CoursesEditor />}
        {activeTab === "gallery" && <GalleryEditor />}
        {activeTab === "testimonials" && <TestimonialsEditor />}
        {activeTab === "contact" && <ContactEditor />}
        {activeTab === "footer" && <FooterEditor />}
      </div>
    </div>
  );
}
