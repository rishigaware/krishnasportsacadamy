"use client";

import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { useCMS } from "@/hooks";
import { DynamicHomeSections } from "@/components/public/DynamicHomeSections";

export default function HomePage() {
  const { cms } = useCMS();
  const { hero } = cms;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[74vh] sm:min-h-[82vh] flex items-center overflow-hidden bg-slate-950 text-white">
        <img
          src={hero.backgroundImage || "/images/hero-martial-arts.jpg"}
          alt={hero.academyName}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* High-contrast dramatic scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full">
          <div className="max-w-2xl space-y-5 sm:space-y-6 animate-slide-up">
            {hero.badge && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-amber-400 max-w-full">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span className="leading-snug">{hero.badge}</span>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs sm:text-base font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em]" style={{ color: "var(--theme-primary)" }}>
                {hero.academyName} • {hero.tagline}
              </p>
              <h1
                className="font-display-theme uppercase font-bold !text-white leading-[1.02] sm:leading-[0.98] tracking-tight"
                style={{
                  fontSize: "calc(clamp(2.05rem, 6vw, 5.1rem) * (var(--theme-heading-size, 100%) / 100%))",
                }}
              >
                {hero.heading}
              </h1>
            </div>

            {hero.subtitle && (
              <p className="text-base sm:text-xl font-medium text-white/90">
                {hero.subtitle}
              </p>
            )}

            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
              {hero.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
              <Link
                href={hero.primaryCtaLink || "/admission"}
                className="btn-theme-primary w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg"
              >
                {hero.primaryCtaText || "Join Now"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={hero.secondaryCtaLink || "/courses"}
                className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-semibold rounded-theme border-2 border-white/40 text-white hover:bg-white hover:text-slate-950 transition inline-flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                {hero.secondaryCtaText || "Explore Classes"}
              </Link>
            </div>
          </div>

          {/* Hero Stat Strip */}
          {hero.stats?.length > 0 && (
            <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
              {hero.stats.map((stat) => (
                <div key={stat.id}>
                  <p
                    className="font-display-theme text-3xl sm:text-4xl font-bold leading-none"
                    style={{ color: "#FFFFFF" }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/65 mt-1.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dynamic CMS-Managed Homepage Sections */}
      <DynamicHomeSections />
    </div>
  );
}
