"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Users, IndianRupee } from "lucide-react";
import { useCMS } from "@/hooks";
import { SectionHeading } from "@/components/common/SectionHeading";

export default function CoursesPage() {
  const { cms } = useCMS();
  const activeCourses = (cms.courses || []).filter((c) => c.enabled !== false);

  return (
    <div>
      {/* Hero */}
      <section className="relative py-16 sm:py-28 bg-slate-950 text-white overflow-hidden">
        <img
          src={cms.coursesPage?.heroImage || "/images/taekwondo-class.jpg"}
          alt="Martial Arts Courses"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-400 mb-3">
            <span className="h-[2px] w-7 bg-amber-400 shrink-0" />
            {cms.coursesPage?.eyebrow || "Training Programs"}
          </div>
          <h1 className="font-display-theme uppercase font-bold text-3xl sm:text-6xl !text-white leading-[1.04]">
            {cms.coursesPage?.heroTitle || "Karate & Taekwondo Courses"}
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-white/80 max-w-2xl">
            {cms.coursesPage?.heroSubtitle || "Transparent batch timings, age-appropriate curriculum, certified belt grading, and flexible fee plans built for lasting mastery."}
          </p>
        </div>
      </section>

      {/* Course Sections */}
      <div className="divide-y" style={{ borderColor: "var(--theme-border)" }}>
        {activeCourses.map((course, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <section
              key={course.id}
              id={course.slug}
              className="public-section scroll-mt-24"
              style={{
                backgroundColor: idx % 2 === 1 ? "var(--theme-surface-alt)" : "var(--theme-bg)",
              }}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Image */}
                <div className={`lg:col-span-5 ${reversed ? "lg:order-2" : ""}`}>
                  <div className="relative overflow-hidden rounded-theme shadow-2xl border" style={{ borderColor: "var(--theme-border)" }}>
                    <img
                      src={course.image}
                      alt={course.name}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <span
                      className="absolute top-4 left-4 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white rounded-sm"
                      style={{ backgroundColor: "var(--theme-primary)" }}
                    >
                      {course.category}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className={`lg:col-span-7 space-y-6 ${reversed ? "lg:order-1" : ""}`}>
                  <SectionHeading
                    eyebrow={`${course.category} Program`}
                    title={course.name}
                    subtitle={course.description}
                  />

                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="card-theme p-4 !transform-none space-y-1">
                      <div className="flex items-center gap-2 font-bold uppercase text-xs tracking-wider" style={{ color: "var(--theme-primary)" }}>
                        <Users className="w-4 h-4" /> Age Group
                      </div>
                      <p className="font-medium">{course.ageGroup}</p>
                    </div>
                    <div className="card-theme p-4 !transform-none space-y-1">
                      <div className="flex items-center gap-2 font-bold uppercase text-xs tracking-wider" style={{ color: "var(--theme-primary)" }}>
                        <Clock className="w-4 h-4" /> Training Duration
                      </div>
                      <p className="font-medium">{course.duration}</p>
                    </div>
                    <div className="card-theme p-4 !transform-none space-y-1">
                      <div className="flex items-center gap-2 font-bold uppercase text-xs tracking-wider" style={{ color: "var(--theme-primary)" }}>
                        <IndianRupee className="w-4 h-4" /> Fees
                      </div>
                      <p className="font-bold text-base" style={{ color: "var(--theme-heading)" }}>
                        {course.feeLabel}
                      </p>
                      <p className="text-xs opacity-75">{course.admissionFee}</p>
                    </div>
                    <div className="card-theme p-4 !transform-none space-y-1">
                      <p className="font-bold uppercase text-xs tracking-wider" style={{ color: "var(--theme-primary)" }}>
                        Eligibility
                      </p>
                      <p className="text-xs sm:text-sm">{course.eligibility}</p>
                    </div>
                  </div>

                  {/* Batches */}
                  <div className="space-y-2">
                    <h3 className="font-display-theme uppercase text-sm font-bold tracking-wider">
                      Batch Timings
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(course.batches || []).map((batch, i) => (
                        <span
                          key={i}
                          className="text-xs sm:text-sm px-3 py-1.5 rounded-theme border font-medium"
                          style={{
                            borderColor: "var(--theme-border)",
                            backgroundColor: "var(--theme-surface)",
                          }}
                        >
                          {batch}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {(course.benefits || []).map((b, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: "var(--theme-primary)" }}
                        />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Link
                      href={`/admission?course=${encodeURIComponent(course.category)}`}
                      className="btn-theme-primary inline-flex items-center gap-2 px-7 py-3.5 text-sm"
                    >
                      Enroll Now
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
