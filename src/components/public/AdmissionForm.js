"use client";

import { useState, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  Upload,
  X,
  FileText,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  ArrowRight,
  User,
  GraduationCap,
  Paperclip,
} from "lucide-react";
import { useCMS, useAdmissions, useToast } from "@/hooks";
import { validateFile, fileToDataUrl, isValidEmail, isValidPhone } from "@/utils/validators";
import { formatFileSize, generateId } from "@/utils/formatters";

const DOC_SLOTS = [
  { key: "photo", label: "Student Photograph", allowPdf: false, required: true, accept: "image/jpeg,image/png,image/webp", hint: "JPG/PNG/WEBP • Max 3 MB" },
  { key: "birthCert", label: "Birth Certificate", allowPdf: true, required: false, accept: "image/jpeg,image/png,image/webp,application/pdf", hint: "JPG/PNG/WEBP/PDF • Max 3 MB" },
  { key: "idDoc", label: "Aadhaar Card / Identity Document", allowPdf: true, required: false, accept: "image/jpeg,image/png,image/webp,application/pdf", hint: "JPG/PNG/WEBP/PDF • Max 3 MB" },
  { key: "additional", label: "Additional Document", allowPdf: true, required: false, accept: "image/jpeg,image/png,image/webp,application/pdf", hint: "Previous belt certificate, medical note, etc." },
];

export function AdmissionForm() {
  const searchParams = useSearchParams();
  const initialCourse = searchParams.get("course") || "Karate";
  const validInitial = ["Karate", "Taekwondo", "Both"].includes(initialCourse) ? initialCourse : "Karate";

  const { cms } = useCMS();
  const { submitAdmission } = useAdmissions();
  const { showToast } = useToast();

  const [docs, setDocs] = useState({});
  const [docErrors, setDocErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const fileRefs = useRef({});

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      studentName: "",
      dateOfBirth: "",
      gender: "Male",
      parentName: "",
      phone: "",
      altPhone: "",
      email: "",
      address: "",
      course: validInitial,
      preferredBatch: "",
      experience: "",
      medicalInfo: "",
      message: "",
    },
  });

  const selectedCourse = watch("course");

  const availableBatches = useMemo(() => {
    const matched = (cms.courses || []).filter(
      (c) => c.enabled !== false && (c.category === selectedCourse || selectedCourse === "Both")
    );
    const list = matched.flatMap((c) => c.batches || []);
    return list.length > 0
      ? list
      : [
          "Morning Batch: 6:30 AM – 7:30 AM (Mon, Wed, Fri)",
          "Evening Juniors: 4:30 PM – 5:30 PM (Tue, Thu, Sat)",
          "Evening Teens & Adults: 6:00 PM – 7:00 PM (Mon–Fri)",
        ];
  }, [cms.courses, selectedCourse]);

  const handleFileChange = async (slot, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateFile(file, { allowPdf: slot.allowPdf });
    if (!check.valid) {
      setDocErrors((prev) => ({ ...prev, [slot.key]: check.error }));
      e.target.value = "";
      return;
    }
    try {
      const previewUrl = await fileToDataUrl(file);
      setDocs((prev) => ({
        ...prev,
        [slot.key]: {
          id: generateId("doc"),
          label: slot.label,
          name: file.name,
          type: file.type,
          size: file.size,
          url: previewUrl,
          isDemoAsset: false,
        },
      }));
      setDocErrors((prev) => ({ ...prev, [slot.key]: "" }));
    } catch {
      setDocErrors((prev) => ({ ...prev, [slot.key]: "Could not generate local preview." }));
    }
    e.target.value = "";
  };

  const removeDoc = (key) => {
    setDocs((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const uploadedDocs = Object.values(docs);
      const record = await submitAdmission(data, uploadedDocs);
      setSubmittedRecord(record);
      if (record.delivery?.emailSent && record.delivery?.sheetSaved) {
        showToast(
          `Application ${record.applicationId} saved to "${record.delivery.sheetTab}" tab & emailed!`,
          "success"
        );
      } else if (record.delivery?.sheetSaved) {
        showToast(
          `Application ${record.applicationId} saved to "${record.delivery.sheetTab}" tab!`,
          "success"
        );
      } else if (record.delivery?.emailSent) {
        showToast(
          `Application ${record.applicationId} emailed successfully!`,
          "success"
        );
      } else {
        showToast(
          `Application ${record.applicationId} logged (configure webhook/env vars for live Google Sheets & email).`,
          "info"
        );
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message || "Submission failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div className="max-w-2xl mx-auto card-theme p-8 sm:p-10 text-center space-y-6 animate-slide-up !transform-none">
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "var(--theme-primary)" }}>
            {submittedRecord.delivery?.configured ? "Application Submitted" : "Application Logged (Setup Required)"}
          </p>
          <h2 className="font-display-theme uppercase text-3xl sm:text-4xl font-bold">
            Welcome, {submittedRecord.studentName}!
          </h2>
          <p className="opacity-80">
            Your application for <strong>{submittedRecord.course}</strong> has been processed via <code>/api/admissions</code>.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <span className={`px-2.5 py-1 rounded-full font-semibold ${submittedRecord.delivery?.emailSent ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-800"}`}>
            {submittedRecord.delivery?.emailSent ? `Email Sent (${submittedRecord.delivery.recipient})` : "Email: Pending Env Setup"}
          </span>
          <span className={`px-2.5 py-1 rounded-full font-semibold ${submittedRecord.delivery?.sheetSaved ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-800"}`}>
            {submittedRecord.delivery?.sheetSaved ? `Saved to Tab: ${submittedRecord.delivery.sheetTab}` : `Sheet Tab (${submittedRecord.sheetTab || submittedRecord.course}): Pending Webhook`}
          </span>
          {submittedRecord.driveFolderUrl && (
            <a
              href={submittedRecord.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-full font-semibold bg-sky-500/15 text-sky-700 hover:underline"
            >
              Open Google Drive Folder
            </a>
          )}
        </div>

        <div
          className="p-5 rounded-theme border text-left space-y-2 text-sm"
          style={{ backgroundColor: "var(--theme-surface-alt)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex justify-between gap-2">
            <span className="opacity-70">Unique Application ID</span>
            <span className="font-mono font-bold text-base" style={{ color: "var(--theme-primary)" }}>
              {submittedRecord.applicationId}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="opacity-70">Selected Course</span>
            <span className="font-semibold">{submittedRecord.course}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="opacity-70">Preferred Batch</span>
            <span className="font-semibold text-right">{submittedRecord.preferredBatch || "To be assigned"}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="opacity-70">Status</span>
            <span className="font-semibold text-blue-600">New</span>
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-left p-4 rounded-theme bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Storage Notice:</strong> Selected documents are never saved inside browser <code>localStorage</code>. When the Google Sheets/Drive webhook is configured, files are stored securely inside this student&apos;s segregated Google Drive folder; otherwise they remain local browser previews only.
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmittedRecord(null);
              setDocs({});
              reset();
            }}
            className="btn-theme-secondary px-6 py-3 text-sm"
          >
            Submit Another Application
          </button>
          <Link href="/admin/login" className="btn-theme-primary px-6 py-3 text-sm inline-flex items-center gap-2">
            View In Admin Demo
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-theme border px-3.5 py-2.5 text-sm bg-transparent focus:outline-none focus:ring-2 transition";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      {/* Hidden spam honeypot field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("website")}
      />
      {/* Transparency Banner */}
      <div className="flex items-start gap-3 p-4 rounded-theme border border-amber-500/30 bg-amber-500/10 text-xs sm:text-sm">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-900">Document &amp; Privacy Notice:</strong>{" "}
          <span className="text-amber-800">
            This form submits through <code>/api/admissions</code> into its dedicated course tab in Google Sheets, creates a unique Google Drive folder, and emails the academy once the webhook env vars are configured. Documents are never saved in browser <code>localStorage</code>.
          </span>
        </div>
      </div>

      {/* Section 1: Student Information */}
      <div className="card-theme p-6 sm:p-8 space-y-6 !transform-none">
        <div className="flex items-center gap-3 pb-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white" style={{ backgroundColor: "var(--theme-primary)" }}>
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display-theme uppercase text-xl font-bold">1. Student &amp; Contact Details</h2>
            <p className="text-xs opacity-70">Personal and parent/guardian contact information</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
              Student Full Name *
            </label>
            <input
              type="text"
              placeholder="e.g., Aarav Deshmukh"
              className={inputClass}
              style={{ borderColor: errors.studentName ? "#E11D48" : "var(--theme-border)" }}
              {...register("studentName", { required: "Student name is required", minLength: { value: 2, message: "Enter at least 2 characters" } })}
            />
            {errors.studentName && <p className="text-xs text-rose-600 mt-1">{errors.studentName.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Date of Birth *</label>
            <input
              type="date"
              className={inputClass}
              style={{ borderColor: errors.dateOfBirth ? "#E11D48" : "var(--theme-border)" }}
              {...register("dateOfBirth", { required: "Date of birth is required" })}
            />
            {errors.dateOfBirth && <p className="text-xs text-rose-600 mt-1">{errors.dateOfBirth.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Gender *</label>
            <select
              className={inputClass}
              style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}
              {...register("gender", { required: true })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
              Parent / Guardian Name *
            </label>
            <input
              type="text"
              placeholder="Enter parent or guardian name (or Self for adults)"
              className={inputClass}
              style={{ borderColor: errors.parentName ? "#E11D48" : "var(--theme-border)" }}
              {...register("parentName", { required: "Parent/Guardian name is required" })}
            />
            {errors.parentName && <p className="text-xs text-rose-600 mt-1">{errors.parentName.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Phone Number *</label>
            <input
              type="tel"
              placeholder="+91 98XXX XXXXX"
              className={inputClass}
              style={{ borderColor: errors.phone ? "#E11D48" : "var(--theme-border)" }}
              {...register("phone", {
                required: "Phone number is required",
                validate: (v) => isValidPhone(v) || "Enter a valid 10+ digit phone number",
              })}
            />
            {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Alternative Phone</label>
            <input
              type="tel"
              placeholder="Optional backup number"
              className={inputClass}
              style={{ borderColor: "var(--theme-border)" }}
              {...register("altPhone")}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Email Address *</label>
            <input
              type="email"
              placeholder="you@example.com"
              className={inputClass}
              style={{ borderColor: errors.email ? "#E11D48" : "var(--theme-border)" }}
              {...register("email", {
                required: "Email address is required",
                validate: (v) => isValidEmail(v) || "Enter a valid email address",
              })}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Residential Address *</label>
            <textarea
              rows={2}
              placeholder="Street, apartment, area, city, PIN code"
              className={inputClass}
              style={{ borderColor: errors.address ? "#E11D48" : "var(--theme-border)" }}
              {...register("address", { required: "Residential address is required" })}
            />
            {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address.message}</p>}
          </div>
        </div>
      </div>

      {/* Section 2: Course & Medical */}
      <div className="card-theme p-6 sm:p-8 space-y-6 !transform-none">
        <div className="flex items-center gap-3 pb-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white" style={{ backgroundColor: "var(--theme-accent)" }}>
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display-theme uppercase text-xl font-bold">2. Training Preferences</h2>
            <p className="text-xs opacity-70">Select your martial art discipline and preferred batch schedule</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Interested Course *</label>
            <select
              className={inputClass}
              style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}
              {...register("course", { required: true })}
            >
              <option value="Karate">Karate Training</option>
              <option value="Taekwondo">Taekwondo Training</option>
              <option value="Both">Both (Karate + Taekwondo)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Preferred Batch *</label>
            <select
              className={inputClass}
              style={{ borderColor: errors.preferredBatch ? "#E11D48" : "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}
              {...register("preferredBatch", { required: "Please select a preferred batch" })}
            >
              <option value="">Choose a batch timing...</option>
              {availableBatches.map((batch, idx) => (
                <option key={idx} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
            {errors.preferredBatch && <p className="text-xs text-rose-600 mt-1">{errors.preferredBatch.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Previous Martial Arts Experience</label>
            <input
              type="text"
              placeholder="e.g., Beginner, Yellow Belt, 6 months boxing"
              className={inputClass}
              style={{ borderColor: "var(--theme-border)" }}
              {...register("experience")}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Medical Information (Optional)</label>
            <input
              type="text"
              placeholder="Allergies, past injuries, asthma, etc."
              className={inputClass}
              style={{ borderColor: "var(--theme-border)" }}
              {...register("medicalInfo")}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Additional Message</label>
            <textarea
              rows={3}
              placeholder="Any specific goals, questions, or scheduling notes..."
              className={inputClass}
              style={{ borderColor: "var(--theme-border)" }}
              {...register("message")}
            />
          </div>
        </div>
      </div>

      {/* Section 3: Local Document Previews */}
      <div className="card-theme p-6 sm:p-8 space-y-6 !transform-none">
        <div className="flex items-center gap-3 pb-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white" style={{ backgroundColor: "var(--theme-secondary)" }}>
            <Paperclip className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display-theme uppercase text-xl font-bold">3. Document Upload (Local Preview UI)</h2>
            <p className="text-xs opacity-70">Files stay strictly inside your browser session and are never transmitted to a server</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {DOC_SLOTS.map((slot) => {
            const uploaded = docs[slot.key];
            const error = docErrors[slot.key];
            return (
              <div
                key={slot.key}
                className="p-4 rounded-theme border-2 border-dashed flex flex-col justify-between gap-3"
                style={{
                  borderColor: error ? "#E11D48" : uploaded ? "#10B981" : "var(--theme-border)",
                  backgroundColor: "var(--theme-surface-alt)",
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold" style={{ color: "var(--theme-heading)" }}>
                      {slot.label}
                    </p>
                    <p className="text-xs opacity-70">{slot.hint}</p>
                  </div>
                  {uploaded && (
                    <button
                      type="button"
                      onClick={() => removeDoc(slot.key)}
                      className="p-1.5 rounded-full bg-rose-500/15 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                      aria-label={`Remove ${slot.label}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {uploaded ? (
                  <div className="flex items-center gap-3 p-2.5 rounded-theme border bg-white/80" style={{ borderColor: "var(--theme-border)" }}>
                    {uploaded.type.startsWith("image/") ? (
                      <img
                        src={uploaded.url}
                        alt={uploaded.name}
                        className="w-14 h-14 rounded object-cover shrink-0 border"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate text-slate-900">{uploaded.name}</p>
                      <p className="text-[11px] text-slate-500">{formatFileSize(uploaded.size)} • Local preview ready</p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRefs.current[slot.key]?.click()}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-theme border text-xs font-semibold hover:border-current transition"
                    style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-surface)" }}
                  >
                    <Upload className="w-4 h-4" />
                    Select File For Preview
                  </button>
                )}

                <input
                  ref={(el) => { fileRefs.current[slot.key] = el; }}
                  type="file"
                  accept={slot.accept}
                  className="hidden"
                  onChange={(e) => handleFileChange(slot, e)}
                />
                {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs opacity-70">
          By submitting, you acknowledge this is a frontend demonstration form.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-theme-primary w-full sm:w-auto px-10 py-4 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              Submit Admission Application
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
