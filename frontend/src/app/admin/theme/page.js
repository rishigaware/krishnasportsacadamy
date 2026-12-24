"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Save,
  RotateCcw,
  Sparkles,
  Eye,
  Sun,
  Moon,
  Sliders,
  Check,
  ExternalLink,
  Undo2,
} from "lucide-react";
import { useTheme, useCMS, useToast } from "@/hooks";
import {
  FONT_OPTIONS,
  BORDER_RADIUS_OPTIONS,
  BUTTON_STYLE_OPTIONS,
  CARD_STYLE_OPTIONS,
  SPACING_OPTIONS,
} from "@/config/appConfig";
import { themeToCssVars } from "@/utils/themeVars";

const COLOR_FIELDS = [
  { key: "primary", label: "Primary Color" },
  { key: "secondary", label: "Secondary Color" },
  { key: "accent", label: "Accent Color" },
  { key: "background", label: "Background Color" },
  { key: "surface", label: "Card Surface" },
  { key: "surfaceAlt", label: "Alternate Section" },
  { key: "text", label: "Body Text Color" },
  { key: "heading", label: "Heading Color" },
  { key: "header", label: "Header Background" },
  { key: "headerText", label: "Header Text" },
  { key: "footer", label: "Footer Background" },
  { key: "footerText", label: "Footer Text" },
  { key: "buttonBg", label: "Button Color" },
  { key: "buttonText", label: "Button Text" },
  { key: "buttonHover", label: "Button Hover" },
  { key: "border", label: "Border Color" },
];

export default function AdminThemePage() {
  const {
    draftTheme,
    publishedTheme,
    presets,
    isPreviewing,
    setIsPreviewing,
    updateDraftColor,
    updateDraftTypography,
    updateDraftAppearance,
    setDraftMode,
    applyPreset,
    saveDraft,
    publishTheme,
    resetTheme,
    revertDraftToPublished,
  } = useTheme();
  const { cms } = useCMS();
  const { showToast } = useToast();

  const [tab, setTab] = useState("colors");
  const previewVars = themeToCssVars(draftTheme);

  const handleSaveDraft = async () => {
    await saveDraft();
    showToast("Theme draft saved locally.", "info");
  };

  const handlePublish = async () => {
    await publishTheme();
    showToast("Theme published! Public website updated immediately.", "success");
  };

  const handleReset = async () => {
    if (!window.confirm("Reset the website theme to Crimson Dojo default?")) return;
    await resetTheme();
    showToast("Theme reset to default preset.", "info");
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Live Theme Customizer</h2>
          <p className="text-sm text-slate-500">
            Customize colors, typography, and appearance. Published changes apply globally across the entire public website via CSS variables.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPreviewing((p) => !p);
              showToast(
                !isPreviewing
                  ? "Live root preview enabled."
                  : "Returned to published theme preview.",
                "info"
              );
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
              isPreviewing
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Eye className="w-4 h-4" />
            {isPreviewing ? "Previewing Globally" : "Preview Globally"}
          </button>
          <button
            type="button"
            onClick={revertDraftToPublished}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Undo2 className="w-4 h-4" /> Revert
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow-sm"
          >
            <Sparkles className="w-4 h-4" /> Publish Theme
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {/* Mode & Presets */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">Mode:</span>
            {[
              { id: "light", label: "Light", icon: Sun },
              { id: "dark", label: "Dark", icon: Moon },
              { id: "custom", label: "Custom", icon: Sliders },
            ].map((m) => {
              const Icon = m.icon;
              const active = draftTheme.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDraftMode(m.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    active ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {m.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Published: <strong className="text-slate-900">{publishedTheme.name}</strong>
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(presets).map((preset) => {
            const active = draftTheme.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`text-left p-3 rounded-xl border transition ${
                  active ? "border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40" : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: preset.colors.primary }} />
                    <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: preset.colors.secondary }} />
                    <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: preset.colors.accent }} />
                    <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: preset.colors.background }} />
                  </div>
                  {active && <Check className="w-4 h-4 text-rose-600" />}
                </div>
                <p className="text-xs font-bold text-slate-900">{preset.name}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Controls + Live Preview */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
            {[
              { id: "colors", label: "Colors" },
              { id: "typography", label: "Typography" },
              { id: "appearance", label: "Appearance" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-3 text-xs sm:text-sm font-bold transition ${
                  tab === t.id
                    ? "bg-white text-rose-600 border-b-2 border-rose-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5 max-h-[640px] overflow-y-auto space-y-5">
            {tab === "colors" && (
              <div className="grid sm:grid-cols-2 gap-4">
                {COLOR_FIELDS.map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draftTheme.colors[field.key] || "#000000"}
                        onChange={(e) => updateDraftColor(field.key, e.target.value)}
                        className="w-10 h-9 rounded border border-slate-300 cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={draftTheme.colors[field.key] || ""}
                        onChange={(e) => updateDraftColor(field.key, e.target.value)}
                        className="flex-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "typography" && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Body Font Family
                  </label>
                  <select
                    value={draftTheme.typography.fontFamily}
                    onChange={(e) => updateDraftTypography("fontFamily", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Heading Font Family
                  </label>
                  <select
                    value={draftTheme.typography.headingFontFamily}
                    onChange={(e) => updateDraftTypography("headingFontFamily", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Heading Size Scale</span>
                    <span>{draftTheme.typography.headingSizeScale}%</span>
                  </div>
                  <input
                    type="range"
                    min="85"
                    max="125"
                    value={draftTheme.typography.headingSizeScale}
                    onChange={(e) => updateDraftTypography("headingSizeScale", Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Body Font Size</span>
                    <span>{draftTheme.typography.bodySize}px</span>
                  </div>
                  <input
                    type="range"
                    min="14"
                    max="19"
                    value={draftTheme.typography.bodySize}
                    onChange={(e) => updateDraftTypography("bodySize", Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Base Font Weight
                  </label>
                  <select
                    value={draftTheme.typography.fontWeight}
                    onChange={(e) => updateDraftTypography("fontWeight", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="400">Regular (400)</option>
                    <option value="500">Medium (500)</option>
                    <option value="600">Semibold (600)</option>
                  </select>
                </div>
              </div>
            )}

            {tab === "appearance" && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Border Radius
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BORDER_RADIUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateDraftAppearance("borderRadius", opt.value)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                          draftTheme.appearance.borderRadius === opt.value
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Button Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {BUTTON_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateDraftAppearance("buttonStyle", opt.value)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                          draftTheme.appearance.buttonStyle === opt.value
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Card Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {CARD_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateDraftAppearance("cardStyle", opt.value)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                          draftTheme.appearance.cardStyle === opt.value
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Section Spacing
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SPACING_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateDraftAppearance("sectionSpacing", opt.value)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                          draftTheme.appearance.sectionSpacing === opt.value
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Website Preview */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-slate-600 ml-2">Live Preview</span>
            </div>
            <Link
              href="/"
              target="_blank"
              className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
            >
              Open Full Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div
            style={{
              ...previewVars,
              backgroundColor: "var(--theme-bg)",
              color: "var(--theme-text)",
              fontFamily: "var(--theme-font-family)",
              fontSize: "var(--theme-body-size)",
            }}
            data-theme-mode={draftTheme.mode}
            data-btn-style={draftTheme.appearance.buttonStyle}
            data-card-style={draftTheme.appearance.cardStyle}
            className="public-site overflow-hidden"
          >
            {/* Mini Header */}
            <div
              style={{
                backgroundColor: "var(--theme-header)",
                color: "var(--theme-header-text)",
              }}
              className="px-5 py-3.5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-sm flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: "var(--theme-primary)" }}
                >
                  K
                </div>
                <span className="font-display-theme uppercase font-bold text-sm tracking-wide">
                  {cms.header.academyName}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-4 text-[11px] uppercase tracking-wider opacity-85">
                <span>Home</span>
                <span>About</span>
                <span>Courses</span>
                <span>Gallery</span>
              </div>
              <span className="btn-theme-primary px-3 py-1 text-[11px] cursor-default">
                Join Now
              </span>
            </div>

            {/* Mini Hero */}
            <div className="relative h-56 flex items-center px-6 text-white overflow-hidden">
              <img
                src={cms.hero.backgroundImage}
                alt="Preview Hero"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />
              <div className="relative z-10 max-w-md space-y-2.5">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: "var(--theme-accent)" }}
                >
                  {cms.hero.academyName}
                </p>
                <h3
                  className="font-display-theme uppercase font-bold !text-white leading-none"
                  style={{
                    fontSize: `calc(1.9rem * (${draftTheme.typography.headingSizeScale} / 100))`,
                  }}
                >
                  {cms.hero.heading}
                </h3>
                <p className="text-xs text-white/80 line-clamp-2">{cms.hero.description}</p>
                <div className="flex gap-2 pt-1">
                  <span className="btn-theme-primary px-4 py-1.5 text-xs cursor-default">
                    {cms.hero.primaryCtaText}
                  </span>
                  <span className="px-4 py-1.5 text-xs border border-white/40 text-white rounded-theme">
                    {cms.hero.secondaryCtaText}
                  </span>
                </div>
              </div>
            </div>

            {/* Mini Cards */}
            <div className="p-6 space-y-4">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: "var(--theme-primary)" }}
                >
                  Core Disciplines
                </p>
                <h4
                  className="font-display-theme uppercase font-bold text-xl"
                  style={{ color: "var(--theme-heading)" }}
                >
                  Karate &amp; Taekwondo Programs
                </h4>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {(cms.courses || []).slice(0, 2).map((course) => (
                  <div key={course.id} className="card-theme p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] uppercase font-bold px-2 py-0.5 text-white rounded-sm"
                        style={{ backgroundColor: "var(--theme-primary)" }}
                      >
                        {course.category}
                      </span>
                      <span className="text-xs font-bold">{course.feeLabel}</span>
                    </div>
                    <p
                      className="font-display-theme uppercase font-bold text-base"
                      style={{ color: "var(--theme-heading)" }}
                    >
                      {course.name}
                    </p>
                    <p className="text-xs opacity-80 line-clamp-2">{course.shortDescription}</p>
                    <span className="btn-theme-primary inline-block px-3 py-1.5 text-[11px] mt-1 cursor-default">
                      Enroll Now
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini Footer */}
            <div
              style={{
                backgroundColor: "var(--theme-footer)",
                color: "var(--theme-footer-text)",
              }}
              className="px-6 py-4 flex items-center justify-between text-[11px]"
            >
              <span>{cms.header.academyName}</span>
              <span className="opacity-70">Theme Mode: {draftTheme.mode.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
