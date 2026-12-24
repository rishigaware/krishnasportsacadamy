"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function HeaderEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [header, setHeader] = useState(cms.header);

  const moveNav = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= header.navItems.length) return;
    const copy = [...header.navItems];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setHeader((h) => ({ ...h, navItems: copy }));
  };

  const updateNav = (idx, patch) => {
    setHeader((h) => ({
      ...h,
      navItems: h.navItems.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const addNav = () => {
    setHeader((h) => ({
      ...h,
      navItems: [...h.navItems, { id: generateId("nav"), label: "New Link", href: "/courses", enabled: true }],
    }));
  };

  const removeNav = (idx) => {
    setHeader((h) => ({
      ...h,
      navItems: h.navItems.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async () => {
    await updateSection("header", header);
    showToast("Header settings saved!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Header &amp; Navigation</h3>
          <p className="text-xs text-slate-500">Logo, academy name, menu order, sticky behavior, and custom colors.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Header
        </button>
      </div>

      <ImageUploadField
        label="Academy Logo (leave empty for built-in crest)"
        value={header.logoUrl || ""}
        onChange={(logoUrl) => setHeader((h) => ({ ...h, logoUrl }))}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Academy Name</label>
          <input
            type="text"
            value={header.academyName}
            onChange={(e) => setHeader((h) => ({ ...h, academyName: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Top Bar Tagline</label>
          <input
            type="text"
            value={header.tagline}
            onChange={(e) => setHeader((h) => ({ ...h, tagline: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">CTA Button Label</label>
          <input
            type="text"
            value={header.ctaLabel}
            onChange={(e) => setHeader((h) => ({ ...h, ctaLabel: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">CTA Button Link</label>
          <input
            type="text"
            value={header.ctaLink}
            onChange={(e) => setHeader((h) => ({ ...h, ctaLink: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Header Background Override (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={header.bgColor || "#0F1318"}
              onChange={(e) => setHeader((h) => ({ ...h, bgColor: e.target.value }))}
              className="w-11 h-10 rounded border border-slate-300 cursor-pointer"
            />
            <input
              type="text"
              value={header.bgColor || ""}
              placeholder="Uses Theme color if empty"
              onChange={(e) => setHeader((h) => ({ ...h, bgColor: e.target.value }))}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Header Text Color Override (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={header.textColor || "#F8F7F4"}
              onChange={(e) => setHeader((h) => ({ ...h, textColor: e.target.value }))}
              className="w-11 h-10 rounded border border-slate-300 cursor-pointer"
            />
            <input
              type="text"
              value={header.textColor || ""}
              placeholder="Uses Theme color if empty"
              onChange={(e) => setHeader((h) => ({ ...h, textColor: e.target.value }))}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(header.sticky)}
          onChange={(e) => setHeader((h) => ({ ...h, sticky: e.target.checked }))}
          className="w-4 h-4 rounded accent-rose-600"
        />
        Enable Sticky Header on scroll
      </label>

      {/* Nav Items */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">Navigation Menu</h4>
          <button
            type="button"
            onClick={addNav}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Menu Item
          </button>
        </div>

        <div className="space-y-2">
          {(header.navItems || []).map((item, idx) => (
            <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateNav(idx, { label: e.target.value })}
                className="flex-1 min-w-[120px] rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={item.href}
                onChange={(e) => updateNav(idx, { href: e.target.value })}
                className="flex-1 min-w-[120px] rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono text-xs"
              />
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => moveNav(idx, -1)} disabled={idx === 0} className="p-1.5 rounded border bg-white disabled:opacity-30">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => moveNav(idx, 1)} disabled={idx === header.navItems.length - 1} className="p-1.5 rounded border bg-white disabled:opacity-30">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateNav(idx, { enabled: !(item.enabled !== false) })}
                  className={`p-1.5 rounded border ${item.enabled !== false ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-200 text-slate-600"}`}
                >
                  {item.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={() => removeNav(idx)} className="p-1.5 rounded border border-rose-200 text-rose-600 bg-white hover:bg-rose-50">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
