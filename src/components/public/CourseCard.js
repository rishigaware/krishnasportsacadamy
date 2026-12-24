"use client";

import Link from "next/link";
import { Clock, Users, CheckCircle2, ArrowRight } from "lucide-react";

export function CourseCard({ course, compact = false }) {
  return (
    <article
      id={course.slug}
      className="card-theme overflow-hidden flex flex-col h-full group"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
        <img
          src={course.image}
          alt={course.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <span
          className="absolute top-4 left-4 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white rounded-sm"
          style={{ backgroundColor: "var(--theme-primary)" }}
        >
          {course.category}
        </span>
        <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-4 flex flex-wrap items-end justify-between gap-2 text-white">
          <span className="font-display-theme uppercase text-lg sm:text-2xl font-bold leading-tight">
            {course.name}
          </span>
          <span className="text-xs sm:text-sm font-bold px-2.5 py-1 rounded bg-black/60 backdrop-blur-sm whitespace-nowrap">
            {course.feeLabel}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6 flex-1 flex flex-col gap-4">
        <p className="text-sm leading-relaxed opacity-85">
          {compact ? course.shortDescription : course.description}
        </p>

        <div className="space-y-2 text-xs sm:text-sm">
          <div className="flex items-start gap-2">
            <Users className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--theme-primary)" }} />
            <span>
              <strong>Age Group:</strong> {course.ageGroup}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--theme-primary)" }} />
            <span>
              <strong>Duration:</strong> {course.duration}
            </span>
          </div>
        </div>

        {!compact && (
          <>
            <div
              className="p-4 rounded-md text-xs sm:text-sm space-y-1.5"
              style={{ backgroundColor: "var(--theme-surface-alt)" }}
            >
              <p className="font-bold uppercase tracking-wider text-xs" style={{ color: "var(--theme-heading)" }}>
                Eligibility & Fees
              </p>
              <p>{course.eligibility}</p>
              <p className="opacity-80">{course.admissionFee}</p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-xs mb-2" style={{ color: "var(--theme-heading)" }}>
                Batch Timings
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                {(course.batches || []).map((b, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <ul className="space-y-1.5 text-xs sm:text-sm pt-1">
          {(course.benefits || []).slice(0, compact ? 3 : 10).map((benefit, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: "var(--theme-primary)" }}
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
          <Link
            href={`/admission?course=${encodeURIComponent(course.category)}`}
            className="btn-theme-primary flex-1 py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2"
          >
            Enroll Now
            <ArrowRight className="w-4 h-4" />
          </Link>
          {compact && (
            <Link
              href={`/courses#${course.slug}`}
              className="btn-theme-secondary py-2.5 px-4 text-sm inline-flex items-center justify-center"
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
