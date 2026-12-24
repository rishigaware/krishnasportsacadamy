"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { generateId } from "@/utils/formatters";

export function FooterEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [footer, setFooter] = useState(cms.footer);

  const updateLink = (group, idx, patch) => {
    setFooter((f) => ({
      ...f,
      [group]: f[group].map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    }));
  };

  const addLink = (group) => {
    setFooter((f) => ({
      ...f,
      [group]: [...(f[group] || []), { id: generateId("fl"), label: "New Link", href: "/" }],
    }));
  };

  const removeLink = (group, idx) => {
    setFooter((f) => ({
      ...f,
      [group]: f[group].filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async () => {
    await updateSection("footer", footer);
    showToast("Footer settings saved!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Footer Management</h3>
          <p className="text-xs text-slate-500">Edit footer description, copyright notice, and link columns.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Footer
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">About Academy Blurb</label>
          <textarea
            rows={3}
            value={footer.aboutText}
            onChange={(e) => setFooter((f) => ({ ...f, aboutText: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Copyright Text (use <code className="bg-slate-100 px-1 rounded">{"{year}"}</code> for current year)
          </label>
          <input
            type="text"
            value={footer.copyrightText}
            onChange={(e) => setFooter((f) => ({ ...f, copyrightText: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {[
          { key: "quickLinks", label: "Quick Links Column" },
          { key: "programLinks", label: "Programs & Portal Column" },
        ].map((col) => (
          <div key={col.key} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">{col.label}</h4>
              <button
                type="button"
                onClick={() => addLink(col.key)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {(footer[col.key] || []).map((link, idx) => (
              <div key={link.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateLink(col.key, idx, { label: e.target.value })}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => updateLink(col.key, idx, { href: e.target.value })}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => removeLink(col.key, idx)}
                  className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
