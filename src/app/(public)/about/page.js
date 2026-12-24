"use client";

import Link from "next/link";
import { ArrowRight, Target, Eye, Trophy } from "lucide-react";
import { useCMS } from "@/hooks";
import { SectionHeading } from "@/components/common/SectionHeading";

export default function AboutPage() {
  const { cms } = useCMS();
  const { about } = cms;

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative py-16 sm:py-28 bg-slate-950 text-white overflow-hidden">
        <img
          src={about.heroImage || "/images/academy-dojo.jpg"}
          alt="Krishna Sports Academy Dojo"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-400 mb-3">
              <span className="h-[2px] w-7 bg-amber-400 shrink-0" />
              About Krishna Sports Academy
            </div>
            <h1 className="font-display-theme uppercase font-bold text-3xl sm:text-6xl !text-white leading-[1.04]">
              {about.heroTitle}
            </h1>
            <p className="mt-4 text-sm sm:text-lg text-white/80 max-w-2xl leading-relaxed">
              {about.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="public-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <SectionHeading
              eyebrow="Who We Are"
              title={about.introHeading}
              subtitle={about.introText}
            />
            <Link
              href="/admission"
              className="btn-theme-primary inline-flex items-center gap-2 px-6 py-3 text-sm"
            >
              Book A Trial Class
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {(about.academyPhotos || []).map((photo, idx) => (
              <div
                key={photo.id}
                className={`overflow-hidden rounded-theme shadow-lg ${
                  idx === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"
                }`}
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="public-section" style={{ backgroundColor: "var(--theme-surface-alt)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <div className="card-theme p-6 sm:p-8 space-y-4">
            <div
              className="w-12 h-12 rounded-theme flex items-center justify-center text-white"
              style={{ backgroundColor: "var(--theme-primary)" }}
            >
              <Target className="w-6 h-6" />
            </div>
            <h2 className="font-display-theme uppercase text-2xl sm:text-3xl font-bold">
              {about.missionTitle}
            </h2>
            <p className="leading-relaxed opacity-85">{about.missionText}</p>
          </div>
          <div className="card-theme p-6 sm:p-8 space-y-4">
            <div
              className="w-12 h-12 rounded-theme flex items-center justify-center text-white"
              style={{ backgroundColor: "var(--theme-accent)" }}
            >
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="font-display-theme uppercase text-2xl sm:text-3xl font-bold">
              {about.visionTitle}
            </h2>
            <p className="leading-relaxed opacity-85">{about.visionText}</p>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="public-section" style={{ backgroundColor: "var(--theme-secondary)", color: "#FFFFFF" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="Our Code"
            title={about.philosophyHeading}
            align="center"
            light
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(about.philosophyPillars || []).map((pillar) => (
              <div
                key={pillar.id}
                className="p-6 rounded-theme bg-white/5 border border-white/10 space-y-3"
              >
                <span className="font-display-theme text-4xl font-bold" style={{ color: "var(--theme-accent)" }}>
                  {pillar.number}
                </span>
                <h3 className="font-display-theme uppercase text-xl font-bold !text-white">
                  {pillar.title}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instructors */}
      <section id="instructors" className="public-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="Faculty"
            title="Meet Our Certified Masters"
            subtitle="Mentors committed to technical mastery, injury-free training, and character building."
            align="center"
          />
          <div className="grid md:grid-cols-3 gap-8">
            {(about.instructors || []).map((inst) => (
              <div key={inst.id} className="card-theme overflow-hidden flex flex-col">
                <div className="aspect-[4/4] bg-slate-900 overflow-hidden">
                  <img
                    src={inst.image}
                    alt={inst.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col">
                  <div>
                    <h3 className="font-display-theme uppercase text-2xl font-bold">{inst.name}</h3>
                    <p className="text-sm font-semibold" style={{ color: "var(--theme-primary)" }}>
                      {inst.role}
                    </p>
                    <p className="text-xs opacity-70 mt-0.5">{inst.rank} • {inst.experience}</p>
                  </div>
                  <p className="text-sm leading-relaxed opacity-85 flex-1">{inst.bio}</p>
                  {inst.specialties?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {inst.specialties.map((spec, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2.5 py-1 rounded-full font-medium"
                          style={{
                            backgroundColor: "var(--theme-surface-alt)",
                            color: "var(--theme-heading)",
                          }}
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="public-section" style={{ backgroundColor: "var(--theme-surface-alt)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="Honors"
            title="Key Academy Achievements"
            align="center"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(about.achievements || []).map((ach) => (
              <div key={ach.id} className="card-theme p-6 text-center space-y-3">
                <Trophy className="w-8 h-8 mx-auto" style={{ color: "var(--theme-accent)" }} />
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--theme-primary)" }}>
                  {ach.year} • {ach.metric}
                </p>
                <h3 className="font-display-theme uppercase text-lg font-bold">{ach.title}</h3>
                <p className="text-xs opacity-75">{ach.event}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
