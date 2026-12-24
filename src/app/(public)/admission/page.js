"use client";

import { Suspense } from "react";
import { AdmissionForm } from "@/components/public/AdmissionForm";
import { SectionHeading } from "@/components/common/SectionHeading";

export default function AdmissionPage() {
  return (
    <div>
      <section className="relative py-14 sm:py-20 bg-slate-950 text-white overflow-hidden">
        <img
          src="/images/karate-class.jpg"
          alt="Admission at Krishna Sports Academy"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/50" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-400 mb-3">
            <span className="h-[2px] w-6 sm:w-7 bg-amber-400" />
            Online Enrollment
            <span className="h-[2px] w-6 sm:w-7 bg-amber-400" />
          </div>
          <h1 className="font-display-theme uppercase font-bold text-3xl sm:text-6xl !text-white">
            Student Admission Form
          </h1>
          <p className="mt-3 text-sm sm:text-lg text-white/80 max-w-2xl mx-auto">
            Begin your Karate or Taekwondo journey at Krishna Sports Academy. Complete the form below to submit your admission application.
          </p>
        </div>
      </section>

      <section className="public-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="card-theme p-12 text-center text-sm opacity-70">
                Loading admission form...
              </div>
            }
          >
            <AdmissionForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
