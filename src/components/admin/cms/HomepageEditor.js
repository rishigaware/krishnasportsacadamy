"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus, Eye, EyeOff, Save } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function HomepageEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();

  const [hero, setHero] = useState(cms.hero);
  const [sections, setSections] = useState(cms.homeSections || []);

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSections(copy);
  };

  const updateSec = (idx, patch) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const deleteSec = (idx) => {
    if (!window.confirm("Remove this homepage section?")) return;
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const addCustomSection = () => {
    setSections((prev) => [
      ...prev,
      {
        id: generateId("sec"),
        type: "custom",
        title: "New Custom Section",
        subtitle: "Highlight A Camp, Event Or Offer",
        description: "Edit this description to showcase seasonal workshops, summer camps, or special announcements.",
        image: "/images/kids-training.jpg",
        ctaText: "Learn More",
        ctaLink: "/contact",
        enabled: true,
      },
    ]);
  };

  const handleSaveAll = async () => {
    await updateSection("hero", hero);
    await updateSection("homeSections", sections);
    showToast("Homepage hero & sections saved and published!", "success");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Homepage Hero &amp; Sections</h3>
          <p className="text-xs text-slate-500">Edit banner copy, toggle visibility, reorder, or add custom sections.</p>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Homepage
        </button>
      </div>

      {/* Hero Editor */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
        <h4 className="font-bold text-sm uppercase tracking-wider text-slate-700">Hero Banner</h4>
        <ImageUploadField
          label="Hero Background Image"
          value={hero.backgroundImage}
          onChange={(val) => setHero((h) => ({ ...h, backgroundImage: val }))}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Badge Text</label>
            <input
              type="text"
              value={hero.badge || ""}
              onChange={(e) => setHero((h) => ({ ...h, badge: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Academy Name</label>
            <input
              type="text"
              value={hero.academyName || ""}
              onChange={(e) => setHero((h) => ({ ...h, academyName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Main Heading</label>
            <input
              type="text"
              value={hero.heading || ""}
              onChange={(e) => setHero((h) => ({ ...h, heading: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Subtitle</label>
            <input
              type="text"
              value={hero.subtitle || ""}
              onChange={(e) => setHero((h) => ({ ...h, subtitle: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <textarea
              rows={2}
              value={hero.description || ""}
              onChange={(e) => setHero((h) => ({ ...h, description: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Primary CTA Text</label>
            <input
              type="text"
              value={hero.primaryCtaText || ""}
              onChange={(e) => setHero((h) => ({ ...h, primaryCtaText: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Primary CTA Link</label>
            <input
              type="text"
              value={hero.primaryCtaLink || ""}
              onChange={(e) => setHero((h) => ({ ...h, primaryCtaLink: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Secondary CTA Text</label>
            <input
              type="text"
              value={hero.secondaryCtaText || ""}
              onChange={(e) => setHero((h) => ({ ...h, secondaryCtaText: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Secondary CTA Link</label>
            <input
              type="text"
              value={hero.secondaryCtaLink || ""}
              onChange={(e) => setHero((h) => ({ ...h, secondaryCtaLink: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Sections Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm uppercase tracking-wider text-slate-700">
            Page Sections ({sections.length})
          </h4>
          <button
            type="button"
            onClick={addCustomSection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Section
          </button>
        </div>

        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`rounded-xl border p-4 space-y-3 transition ${
                sec.enabled !== false ? "bg-white border-slate-200" : "bg-slate-100 border-slate-200 opacity-70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold uppercase">
                    {sec.type}
                  </span>
                  <span className="font-bold text-sm text-slate-900">{sec.title}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSec(idx, { enabled: !(sec.enabled !== false) })}
                    className={`p-1.5 rounded border ${
                      sec.enabled !== false
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-300 bg-slate-200 text-slate-600"
                    }`}
                    title={sec.enabled !== false ? "Disable section" : "Enable section"}
                  >
                    {sec.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSec(idx)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                    title="Delete section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Eyebrow / Label</label>
                  <input
                    type="text"
                    value={sec.title || ""}
                    onChange={(e) => updateSec(idx, { title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Heading</label>
                  <input
                    type="text"
                    value={sec.subtitle || ""}
                    onChange={(e) => updateSec(idx, { subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                {sec.description !== undefined && (
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={sec.description || ""}
                      onChange={(e) => updateSec(idx, { description: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                )}
                {(sec.type === "about" || sec.type === "custom") && (
                  <>
                    <div className="sm:col-span-2">
                      <ImageUploadField
                        label="Section Image"
                        value={sec.image || ""}
                        onChange={(val) => updateSec(idx, { image: val })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">CTA Text</label>
                      <input
                        type="text"
                        value={sec.ctaText || ""}
                        onChange={(e) => updateSec(idx, { ctaText: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">CTA Link</label>
                      <input
                        type="text"
                        value={sec.ctaLink || ""}
                        onChange={(e) => updateSec(idx, { ctaLink: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
