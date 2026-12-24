"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Shield, Phone } from "lucide-react";
import { useCMS } from "@/hooks";
import { LogoMark } from "@/components/common/LogoMark";

export function PublicHeader() {
  const { cms } = useCMS();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const header = cms.header;
  const visibleNav = (header.navItems || []).filter((n) => n.enabled !== false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const bgStyle = header.bgColor || "var(--theme-header)";
  const textStyle = header.textColor || "var(--theme-header-text)";

  return (
    <header
      className={`${header.sticky ? "sticky top-0" : "relative"} z-40 transition-shadow duration-300 ${
        scrolled ? "shadow-xl" : ""
      }`}
      style={{
        backgroundColor: bgStyle,
        color: textStyle,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Slim top info strip */}
      <div className="hidden md:block border-b border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between opacity-85">
          <span className="tracking-wider uppercase font-medium">
            {header.tagline}
          </span>
          <div className="flex items-center gap-5">
            <a
              href={`tel:${cms.contact.phone}`}
              className="inline-flex items-center gap-1.5 hover:opacity-100 transition"
            >
              <Phone className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
              {cms.contact.phone}
            </a>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 hover:underline opacity-80 hover:opacity-100"
            >
              <Shield className="w-3.5 h-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 group">
          <LogoMark logoUrl={header.logoUrl} name={header.academyName} size={38} />
          <div className="leading-tight min-w-0">
            <span className="block font-display-theme uppercase font-bold text-base sm:text-xl tracking-wide truncate" style={{ color: textStyle }}>
              {header.academyName}
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.18em] opacity-70 truncate">
              Karate • Taekwondo
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {visibleNav.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                className="relative px-4 py-2 text-sm font-semibold uppercase tracking-wider transition-opacity hover:opacity-100"
                style={{
                  color: textStyle,
                  opacity: isActive ? 1 : 0.78,
                }}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-4 right-4 h-[2px]"
                    style={{ backgroundColor: "var(--theme-primary)" }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href={header.ctaLink || "/admission"}
            className="btn-theme-primary px-5 py-2.5 text-sm inline-flex items-center justify-center whitespace-nowrap"
          >
            {header.ctaLabel || "Join Now"}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-md border border-white/15 hover:bg-white/10 transition"
          aria-label="Toggle navigation menu"
          style={{ color: textStyle }}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="lg:hidden border-t border-white/10 px-4 pt-3 pb-6 space-y-1 animate-fade-in"
          style={{ backgroundColor: bgStyle, color: textStyle }}
        >
          {visibleNav.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`block px-4 py-3 rounded-md text-sm font-semibold uppercase tracking-wider transition ${
                  isActive ? "bg-white/10" : "hover:bg-white/5"
                }`}
                style={{ color: textStyle }}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 flex flex-col gap-2.5 px-2">
            <Link
              href={header.ctaLink || "/admission"}
              className="btn-theme-primary w-full py-3 text-center text-sm"
            >
              {header.ctaLabel || "Join Now"}
            </Link>
            <Link
              href="/admin/login"
              className="w-full py-2.5 text-center text-xs uppercase tracking-wider rounded-md border border-white/20 opacity-85 hover:opacity-100"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
