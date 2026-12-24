"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  Instagram,
  Facebook,
  Youtube,
  Twitter,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { admissionService } from "@/services/admissionService";
import { isValidEmail } from "@/utils/validators";

const SOCIAL_ICONS = {
  Instagram,
  Facebook,
  YouTube: Youtube,
  Twitter,
};

export default function ContactPage() {
  const { cms } = useCMS();
  const { contact } = cms;
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);
  const [sentResult, setSentResult] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const waHref = `https://wa.me/${(contact.whatsappNumber || "").replace(/\D/g, "")}?text=${encodeURIComponent(
    contact.whatsappMessage || "Hello Krishna Sports Academy!"
  )}`;

  const onSubmit = async (data) => {
    setSending(true);
    try {
      const res = await admissionService.submitContactInquiry(data);
      setSentResult(res);
      reset();
      if (res.emailSent && res.sheetSaved) {
        showToast("Inquiry emailed and saved to Google Sheets!", "success");
      } else if (res.emailSent) {
        showToast("Inquiry emailed successfully!", "success");
      } else if (res.sheetSaved) {
        showToast("Inquiry saved to Google Sheets!", "success");
      } else {
        showToast("Inquiry validated (demo mode — configure env vars for live delivery).", "info");
      }
    } catch (err) {
      showToast(err.message || "Could not send message.", "error");
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    "w-full rounded-theme border px-3.5 py-2.5 text-sm bg-transparent focus:outline-none focus:ring-2";

  return (
    <div>
      {/* Hero */}
      <section className="relative py-14 sm:py-20 bg-slate-950 text-white overflow-hidden">
        <img
          src={contact.heroImage || "/images/academy-dojo.jpg"}
          alt="Contact Krishna Sports Academy"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-400 mb-3">
            <span className="h-[2px] w-7 bg-amber-400" />
            Visit Us
          </div>
          <h1 className="font-display-theme uppercase font-bold text-3xl sm:text-6xl !text-white">
            {contact.heading}
          </h1>
          <p className="mt-3 text-sm sm:text-lg text-white/80 max-w-2xl">
            {contact.subtitle}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="public-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
          {/* Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="card-theme p-6 space-y-5 !transform-none">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "var(--theme-primary)" }}>
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-65">Academy Address</p>
                  <p className="text-sm font-medium mt-0.5 leading-relaxed">{contact.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "var(--theme-primary)" }}>
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-65">Phone</p>
                  <a href={`tel:${contact.phone}`} className="block text-sm font-semibold hover:underline mt-0.5">
                    {contact.phone}
                  </a>
                  {contact.altPhone && (
                    <a href={`tel:${contact.altPhone}`} className="block text-sm opacity-75 hover:underline">
                      {contact.altPhone}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "var(--theme-primary)" }}>
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-65">Email</p>
                  <a href={`mailto:${contact.email}`} className="block text-sm font-semibold hover:underline mt-0.5 break-all">
                    {contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-theme flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "var(--theme-primary)" }}>
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-65">Training Hours</p>
                  <p className="text-sm mt-0.5">{contact.hours}</p>
                </div>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-theme bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>

              <div className="pt-2 border-t flex items-center gap-2.5" style={{ borderColor: "var(--theme-border)" }}>
                <span className="text-xs font-bold uppercase tracking-wider opacity-65 mr-1">Follow:</span>
                {(contact.socials || [])
                  .filter((s) => s.enabled !== false)
                  .map((s) => {
                    const Icon = SOCIAL_ICONS[s.platform] || Mail;
                    return (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.platform}
                        className="w-9 h-9 rounded-theme border flex items-center justify-center hover:border-current transition"
                        style={{ borderColor: "var(--theme-border)" }}
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-theme p-6 sm:p-8 !transform-none">
              <h2 className="font-display-theme uppercase text-2xl font-bold mb-1">
                Send Us A Message
              </h2>
              <p className="text-sm opacity-75 mb-6">
                Ask about trial classes, uniform kits, batch slots, or school workshops.
              </p>

              {sentResult ? (
                <div className="p-8 rounded-theme border border-emerald-500/30 bg-emerald-500/10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-lg">
                    {sentResult.configured ? "Inquiry Submitted Successfully" : "Inquiry Logged (Setup Required)"}
                  </h3>
                  <p className="text-sm opacity-85">
                    Reference ID: <span className="font-mono font-bold">{sentResult.id}</span>
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs pt-1">
                    <span className={`px-2.5 py-1 rounded-full font-semibold ${sentResult.emailSent ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-800"}`}>
                      {sentResult.emailSent ? `Email Sent (${sentResult.recipient})` : "Email: Pending Env Setup"}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full font-semibold ${sentResult.sheetSaved ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-800"}`}>
                      {sentResult.sheetSaved ? `Saved to Tab: ${sentResult.sheetTab}` : "Google Sheets: Pending Webhook"}
                    </span>
                    {sentResult.driveFolderUrl && (
                      <a
                        href={sentResult.driveFolderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-full font-semibold bg-sky-500/15 text-sky-700 hover:underline"
                      >
                        Drive Folder Created
                      </a>
                    )}
                  </div>
                  {!sentResult.configured && (
                    <p className="text-xs opacity-75 max-w-md mx-auto">
                      Add <code>GOOGLE_SHEETS_WEBHOOK_URL</code> or free email credentials in <code>.env.local</code> / Vercel to activate live email delivery to <strong>tyrion.mastermind@gmail.com</strong> and Google Sheets storage.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setSentResult(null)}
                    className="btn-theme-primary px-5 py-2 text-sm mt-2"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  {/* Hidden spam honeypot field */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                    {...register("website")}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Your Name *</label>
                      <input
                        type="text"
                        placeholder="Full name"
                        className={inputClass}
                        style={{ borderColor: errors.name ? "#E11D48" : "var(--theme-border)" }}
                        {...register("name", { required: "Name is required" })}
                      />
                      {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="+91 98XXX XXXXX"
                        className={inputClass}
                        style={{ borderColor: errors.phone ? "#E11D48" : "var(--theme-border)" }}
                        {...register("phone", { required: "Phone is required" })}
                      />
                      {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className={inputClass}
                      style={{ borderColor: errors.email ? "#E11D48" : "var(--theme-border)" }}
                      {...register("email", {
                        required: "Email is required",
                        validate: (v) => isValidEmail(v) || "Enter a valid email",
                      })}
                    />
                    {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Subject</label>
                    <input
                      type="text"
                      placeholder="e.g., Free trial class inquiry"
                      className={inputClass}
                      style={{ borderColor: "var(--theme-border)" }}
                      {...register("subject")}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Message *</label>
                    <textarea
                      rows={4}
                      placeholder="Tell us what you are looking for..."
                      className={inputClass}
                      style={{ borderColor: errors.message ? "#E11D48" : "var(--theme-border)" }}
                      {...register("message", { required: "Message is required" })}
                    />
                    {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-theme-primary px-7 py-3 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {sending ? "Sending..." : "Send Inquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Google Maps Embed Placeholder / Iframe */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="overflow-hidden rounded-theme border shadow-lg h-64 sm:h-80 bg-slate-200" style={{ borderColor: "var(--theme-border)" }}>
            <iframe
              title="Krishna Sports Academy Map Location"
              src={contact.mapEmbedUrl || "https://www.google.com/maps?q=Baner+Pune+Maharashtra&output=embed"}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
