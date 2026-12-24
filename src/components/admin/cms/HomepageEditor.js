"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus, Eye, EyeOff, Save } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function HomepageEditor() {
  const { cms, persist } = useCMS();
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

  const ICON_CHOICES = [
    "ShieldCheck", "Award", "Users", "Flame", "Zap", "Shield",
    "Brain", "Heart", "Trophy", "Clock", "Star", "Target", "Dumbbell", "CheckCircle2",
  ];

  const updateHeroStat = (idx, patch) => {
    setHero((h) => ({
      ...h,
      stats: (h.stats || []).map((st, i) => (i === idx ? { ...st, ...patch } : st)),
    }));
  };

  const addHeroStat = () => {
    setHero((h) => ({
      ...h,
      stats: [...(h.stats || []), { id: generateId("hs"), value: "100+", label: "New Metric" }],
    }));
  };

  const removeHeroStat = (idx) => {
    setHero((h) => ({
      ...h,
      stats: (h.stats || []).filter((_, i) => i !== idx),
    }));
  };

  const updateSectionItem = (secIdx, itemIdx, patch) => {
    setSections((prev) =>
      prev.map((s, i) =>
        i !== secIdx
          ? s
          : { ...s, items: (s.items || []).map((it, j) => (j === itemIdx ? { ...it, ...patch } : it)) }
      )
    );
  };

  const addSectionItem = (secIdx, template) => {
    setSections((prev) =>
      prev.map((s, i) =>
        i !== secIdx ? s : { ...s, items: [...(s.items || []), { id: generateId("item"), ...template }] }
      )
    );
  };

  const removeSectionItem = (secIdx, itemIdx) => {
    setSections((prev) =>
      prev.map((s, i) =>
        i !== secIdx ? s : { ...s, items: (s.items || []).filter((_, j) => j !== itemIdx) }
      )
    );
  };

  const handleSaveAll = async () => {
    try {
      await persist({ ...cms, hero, homeSections: sections });
      showToast("Homepage hero, stats & sections saved live!", "success");
    } catch (err) {
      showToast(err.message || "Failed to save homepage.", "error");
    }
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Tagline</label>
            <input
              type="text"
              value={hero.tagline || ""}
              onChange={(e) => setHero((h) => ({ ...h, tagline: e.target.value }))}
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

        {/* Hero Stats */}
        <div className="pt-3 border-t border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Hero Highlight Stats ({(hero.stats || []).length})
            </label>
            <button
              type="button"
              onClick={addHeroStat}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
            >
              <Plus className="w-3.5 h-3.5" /> Add Stat
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {(hero.stats || []).map((st, idx) => (
              <div key={st.id} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={st.value}
                  placeholder="1,400+"
                  onChange={(e) => updateHeroStat(idx, { value: e.target.value })}
                  className="w-24 rounded border border-slate-300 px-2 py-1 text-sm font-bold"
                />
                <input
                  type="text"
                  value={st.label}
                  placeholder="Students Trained"
                  onChange={(e) => updateHeroStat(idx, { label: e.target.value })}
                  className="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeHeroStat(idx)}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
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
                {(sec.type === "whyChooseUs" || sec.type === "benefits") && (
                  <div className="sm:col-span-2 pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Cards / Items ({(sec.items || []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addSectionItem(idx, { icon: "Award", title: "New Feature", text: "Describe this highlight." })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
                      >
                        <Plus className="w-3 h-3" /> Add Item
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(sec.items || []).map((item, iIdx) => (
                        <div key={item.id || iIdx} className="grid sm:grid-cols-12 gap-2 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                          <select
                            value={item.icon || "Award"}
                            onChange={(e) => updateSectionItem(idx, iIdx, { icon: e.target.value })}
                            className="sm:col-span-3 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                          >
                            {ICON_CHOICES.map((ic) => (
                              <option key={ic} value={ic}>{ic}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={item.title || ""}
                            placeholder="Title"
                            onChange={(e) => updateSectionItem(idx, iIdx, { title: e.target.value })}
                            className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={item.text || ""}
                            placeholder="Description"
                            onChange={(e) => updateSectionItem(idx, iIdx, { text: e.target.value })}
                            className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => removeSectionItem(idx, iIdx)}
                            className="sm:col-span-1 p-1.5 text-rose-600 hover:bg-rose-50 rounded justify-self-end"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {sec.type === "faq" && (
                  <div className="sm:col-span-2 pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        FAQ Questions ({(sec.items || []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addSectionItem(idx, { question: "New question?", answer: "Write the answer here." })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
                      >
                        <Plus className="w-3 h-3" /> Add FAQ
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(sec.items || []).map((faq, fIdx) => (
                        <div key={faq.id || fIdx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={faq.question || ""}
                              placeholder="Question"
                              onChange={(e) => updateSectionItem(idx, fIdx, { question: e.target.value })}
                              className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                            />
                            <button
                              type="button"
                              onClick={() => removeSectionItem(idx, fIdx)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={faq.answer || ""}
                            placeholder="Answer"
                            onChange={(e) => updateSectionItem(idx, fIdx, { answer: e.target.value })}
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
