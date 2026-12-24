"use client";

import { MessageCircle } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useCMS } from "@/hooks";

export default function PublicLayout({ children }) {
  const { cms } = useCMS();
  const waHref = `https://wa.me/${(cms.contact.whatsappNumber || "").replace(/\D/g, "")}?text=${encodeURIComponent(
    cms.contact.whatsappMessage || "Hello!"
  )}`;

  return (
    <div className="public-site min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />

      {/* Floating WhatsApp CTA */}
      {cms.contact.whatsappNumber && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-30 flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white p-3 sm:px-4 sm:py-3 shadow-xl transition hover:-translate-y-0.5"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline text-sm font-semibold">WhatsApp Us</span>
        </a>
      )}
    </div>
  );
}
