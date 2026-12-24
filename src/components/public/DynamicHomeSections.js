"use client";

import Link from "next/link";
import {
  ArrowRight,
  Star,
  Trophy,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Quote,
} from "lucide-react";
import { useCMS } from "@/hooks";
import { SectionHeading } from "@/components/common/SectionHeading";
import { DynamicIcon } from "@/components/common/DynamicIcon";
import { CourseCard } from "@/components/public/CourseCard";
import { FAQAccordion } from "@/components/public/FAQAccordion";

export function DynamicHomeSections() {
  const { cms } = useCMS();
  const enabledSections = (cms.homeSections || []).filter((s) => s.enabled !== false);
  const activeCourses = (cms.courses || []).filter((c) => c.enabled !== false);
  const activeTestimonials = (cms.testimonials || []).filter((t) => t.enabled !== false);

  return (
    <>
      {enabledSections.map((section, idx) => {
        const altBg = idx % 2 === 1;

        switch (section.type) {
          case "about":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                  <div className="relative">
                    <div className="overflow-hidden rounded-theme shadow-2xl border" style={{ borderColor: "var(--theme-border)" }}>
                      <img
                        src={section.image || "/images/academy-dojo.jpg"}
                        alt={section.title}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                    <div
                      className="hidden sm:block absolute -bottom-5 -right-5 px-6 py-4 rounded-theme text-white shadow-xl"
                      style={{ backgroundColor: "var(--theme-primary)" }}
                    >
                      <p className="font-display-theme text-3xl font-bold leading-none">14+</p>
                      <p className="text-xs uppercase tracking-widest mt-1 opacity-90">
                        Years Of Excellence
                      </p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <SectionHeading
                      eyebrow={section.title}
                      title={section.subtitle}
                      subtitle={section.description}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-2">
                      <div className="p-4 rounded-theme border" style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}>
                        <p className="font-display-theme uppercase font-bold text-lg" style={{ color: "var(--theme-heading)" }}>
                          Karate Mastery
                        </p>
                        <p className="text-xs opacity-75 mt-1">Traditional Shotokan Kata & Kumite</p>
                      </div>
                      <div className="p-4 rounded-theme border" style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}>
                        <p className="font-display-theme uppercase font-bold text-lg" style={{ color: "var(--theme-heading)" }}>
                          Taekwondo Agility
                        </p>
                        <p className="text-xs opacity-75 mt-1">Olympic-Style Poomsae & Kicks</p>
                      </div>
                    </div>
                    {section.ctaText && (
                      <Link
                        href={section.ctaLink || "/about"}
                        className="btn-theme-primary inline-flex items-center gap-2 px-6 py-3 text-sm"
                      >
                        {section.ctaText}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </section>
            );

          case "courses":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <SectionHeading
                      eyebrow={section.title}
                      title={section.subtitle}
                      subtitle={section.description}
                    />
                    <Link
                      href="/courses"
                      className="btn-theme-secondary inline-flex items-center gap-2 px-5 py-2.5 text-sm shrink-0 self-start md:self-auto"
                    >
                      View All Programs
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {activeCourses.map((course) => (
                      <CourseCard key={course.id} course={course} compact />
                    ))}
                  </div>
                </div>
              </section>
            );

          case "whyChooseUs":
            return (
              <section
                key={section.id}
                className="public-section relative overflow-hidden"
                style={{ backgroundColor: "var(--theme-secondary)", color: "#F8FAFC" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
                  <SectionHeading
                    eyebrow={section.title}
                    title={section.subtitle}
                    subtitle={section.description}
                    align="center"
                    light
                  />
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {(section.items || []).map((item) => (
                      <div
                        key={item.id}
                        className="p-6 rounded-theme bg-white/5 border border-white/10 hover:border-white/25 transition"
                      >
                        <div
                          className="w-12 h-12 rounded-theme flex items-center justify-center mb-5 text-white"
                          style={{ backgroundColor: "var(--theme-primary)" }}
                        >
                          <DynamicIcon name={item.icon} className="w-6 h-6" />
                        </div>
                        <h3 className="font-display-theme uppercase text-xl font-bold !text-white mb-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-white/75 leading-relaxed">{item.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "benefits":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <SectionHeading
                    eyebrow={section.title}
                    title={section.subtitle}
                    subtitle={section.description}
                    align="center"
                  />
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(section.items || []).map((item) => (
                      <div key={item.id} className="card-theme p-6 flex gap-4">
                        <div
                          className="w-11 h-11 rounded-theme flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: "rgba(200,30,46,0.1)",
                            color: "var(--theme-primary)",
                          }}
                        >
                          <DynamicIcon name={item.icon} className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display-theme uppercase text-lg font-bold mb-1.5">
                            {item.title}
                          </h3>
                          <p className="text-sm opacity-80 leading-relaxed">{item.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "instructors":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <SectionHeading
                      eyebrow={section.title}
                      title={section.subtitle}
                      subtitle={section.description}
                    />
                    <Link
                      href="/about#instructors"
                      className="btn-theme-secondary px-5 py-2.5 text-sm inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
                    >
                      Full Coach Profiles
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid md:grid-cols-3 gap-7">
                    {(cms.about.instructors || []).map((inst) => (
                      <div key={inst.id} className="card-theme overflow-hidden group">
                        <div className="aspect-[4/4] overflow-hidden bg-slate-900 relative">
                          <img
                            src={inst.image}
                            alt={inst.name}
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          <div className="absolute bottom-3 left-4 right-4 text-white">
                            <span
                              className="inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm mb-1"
                              style={{ backgroundColor: "var(--theme-primary)" }}
                            >
                              {inst.experience}
                            </span>
                            <h3 className="font-display-theme uppercase text-xl font-bold !text-white leading-tight">
                              {inst.name}
                            </h3>
                          </div>
                        </div>
                        <div className="p-5 space-y-2">
                          <p className="text-sm font-semibold" style={{ color: "var(--theme-primary)" }}>
                            {inst.role}
                          </p>
                          <p className="text-xs font-medium opacity-70">{inst.rank}</p>
                          <p className="text-sm opacity-80 leading-relaxed pt-1">{inst.bio}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "achievements":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <SectionHeading
                    eyebrow={section.title}
                    title={section.subtitle}
                    subtitle={section.description}
                    align="center"
                  />
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {(cms.about.achievements || []).map((ach) => (
                      <div key={ach.id} className="card-theme p-6 text-center space-y-3">
                        <div
                          className="w-12 h-12 rounded-full mx-auto flex items-center justify-center text-white"
                          style={{ backgroundColor: "var(--theme-accent)" }}
                        >
                          <Trophy className="w-6 h-6" />
                        </div>
                        <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--theme-primary)" }}>
                          {ach.year} • {ach.metric}
                        </p>
                        <h3 className="font-display-theme uppercase text-lg font-bold leading-snug">
                          {ach.title}
                        </h3>
                        <p className="text-xs opacity-75">{ach.event}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "gallery":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <SectionHeading
                      eyebrow={section.title}
                      title={section.subtitle}
                      subtitle={section.description}
                    />
                    <Link
                      href="/gallery"
                      className="btn-theme-secondary px-5 py-2.5 text-sm inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
                    >
                      Explore Full Gallery
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {(cms.gallery.images || []).slice(0, 4).map((img) => (
                      <Link
                        key={img.id}
                        href="/gallery"
                        className="group relative aspect-[4/3] overflow-hidden rounded-theme bg-slate-900"
                      >
                        <img
                          src={img.image}
                          alt={img.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-85 group-hover:opacity-100 transition" />
                        <div className="absolute bottom-3 left-3 right-3 text-white">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                            {img.category}
                          </span>
                          <p className="text-sm font-semibold leading-tight">{img.title}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "testimonials":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <SectionHeading
                    eyebrow={section.title}
                    title={section.subtitle}
                    subtitle={section.description}
                    align="center"
                  />
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {activeTestimonials.map((t) => (
                      <div key={t.id} className="card-theme p-6 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-0.5 text-amber-500">
                              {Array.from({ length: t.rating || 5 }).map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-current" />
                              ))}
                            </div>
                            <Quote className="w-5 h-5 opacity-25" />
                          </div>
                          <p className="text-sm leading-relaxed opacity-90">&ldquo;{t.quote}&rdquo;</p>
                        </div>
                        <div className="flex items-center gap-3 pt-3 border-t" style={{ borderColor: "var(--theme-border)" }}>
                          {t.image ? (
                            <img
                              src={t.image}
                              alt={t.name}
                              className="w-10 h-10 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                              style={{ backgroundColor: "var(--theme-primary)" }}
                            >
                              {t.avatarFallback || t.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate" style={{ color: "var(--theme-heading)" }}>
                              {t.name}
                            </p>
                            <p className="text-xs opacity-70 truncate">{t.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "faq":
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                  <SectionHeading
                    eyebrow={section.title}
                    title={section.subtitle}
                    align="center"
                  />
                  <FAQAccordion items={section.items || []} />
                </div>
              </section>
            );

          case "contact":
            return (
              <section
                key={section.id}
                className="public-section relative overflow-hidden"
                style={{ backgroundColor: "var(--theme-header)", color: "#F8FAFC" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7 space-y-5">
                      <SectionHeading
                        eyebrow={section.title}
                        title={section.subtitle}
                        subtitle={section.description}
                        light
                      />
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Link
                          href="/admission"
                          className="btn-theme-primary w-full sm:w-auto px-7 py-3.5 text-sm inline-flex items-center justify-center gap-2"
                        >
                          Apply For Admission
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          href="/contact"
                          className="w-full sm:w-auto px-7 py-3.5 text-sm font-semibold rounded-theme border border-white/25 text-white hover:bg-white/10 transition inline-flex items-center justify-center gap-2"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Contact Desk
                        </Link>
                      </div>
                    </div>
                    <div className="lg:col-span-5 p-6 rounded-theme bg-white/5 border border-white/15 space-y-4 text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
                        <p className="text-white/85">{cms.contact.address}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 shrink-0 text-amber-400" />
                        <a href={`tel:${cms.contact.phone}`} className="text-white font-semibold hover:underline">
                          {cms.contact.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 shrink-0 text-amber-400" />
                        <a href={`mailto:${cms.contact.email}`} className="text-white/85 hover:underline break-all">
                          {cms.contact.email}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );

          default:
            /* Custom section added from CMS */
            return (
              <section
                key={section.id}
                className="public-section"
                style={{ backgroundColor: altBg ? "var(--theme-surface-alt)" : "var(--theme-bg)" }}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className={`grid ${section.image ? "lg:grid-cols-2" : ""} gap-10 items-center`}>
                    <div className="space-y-5">
                      <SectionHeading
                        eyebrow={section.title}
                        title={section.subtitle || section.title}
                        subtitle={section.description}
                      />
                      {section.ctaText && (
                        <Link
                          href={section.ctaLink || "/contact"}
                          className="btn-theme-primary inline-flex items-center gap-2 px-6 py-3 text-sm"
                        >
                          {section.ctaText}
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                    {section.image && (
                      <img
                        src={section.image}
                        alt={section.title}
                        className="w-full aspect-[4/3] object-cover rounded-theme shadow-xl"
                      />
                    )}
                  </div>
                </div>
              </section>
            );
        }
      })}
    </>
  );
}
