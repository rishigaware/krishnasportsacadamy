"use client";

import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
  Youtube,
  Twitter,
  ArrowUpRight,
} from "lucide-react";
import { useCMS } from "@/hooks";
import { LogoMark } from "@/components/common/LogoMark";

const SOCIAL_ICON_MAP = {
  Instagram,
  Facebook,
  YouTube: Youtube,
  Twitter,
};

export function PublicFooter() {
  const { cms } = useCMS();
  const { header, footer, contact } = cms;
  const year = new Date().getFullYear();
  const copyright = (footer.copyrightText || "").replace("{year}", String(year));
  const socials = (contact.socials || []).filter((s) => s.enabled !== false);

  return (
    <footer
      style={{
        backgroundColor: "var(--theme-footer)",
        color: "var(--theme-footer-text)",
      }}
      className="border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <LogoMark logoUrl={header.logoUrl} name={header.academyName} size={40} />
              <div>
                <p className="font-display-theme uppercase font-bold text-lg text-white leading-tight">
                  {header.academyName}
                </p>
                <p className="text-[11px] uppercase tracking-widest opacity-65">
                  Karate • Taekwondo
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed opacity-80">{footer.aboutText}</p>
            {socials.length > 0 && (
              <div className="flex items-center gap-2.5 pt-1">
                {socials.map((s) => {
                  const Icon = SOCIAL_ICON_MAP[s.platform] || ArrowUpRight;
                  return (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.platform}
                      className="w-9 h-9 rounded-md border border-white/15 flex items-center justify-center hover:border-white/40 hover:text-white transition"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display-theme uppercase text-white font-bold tracking-wider text-sm mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {(footer.quickLinks || []).map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="opacity-75 hover:opacity-100 hover:translate-x-0.5 inline-block transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="font-display-theme uppercase text-white font-bold tracking-wider text-sm mb-4">
              Programs & Portal
            </h4>
            <ul className="space-y-2.5 text-sm">
              {(footer.programLinks || []).map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="opacity-75 hover:opacity-100 hover:translate-x-0.5 inline-block transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display-theme uppercase text-white font-bold tracking-wider text-sm mb-4">
              Visit The Dojo
            </h4>
            <ul className="space-y-3 text-sm opacity-80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--theme-primary)" }} />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0" style={{ color: "var(--theme-primary)" }} />
                <a href={`tel:${contact.phone}`} className="hover:text-white transition">
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0" style={{ color: "var(--theme-primary)" }} />
                <a href={`mailto:${contact.email}`} className="hover:text-white transition break-all">
                  {contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--theme-primary)" }} />
                <span>{contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-65">
          <p>{copyright}</p>
          <p>Strength • Discipline • Self-Defense</p>
        </div>
      </div>
    </footer>
  );
}
