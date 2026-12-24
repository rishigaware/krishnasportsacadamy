"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function TestimonialsEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [items, setItems] = useState(cms.testimonials || []);

  const updateItem = (idx, patch) => {
    setItems((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  };

  const addItem = () => {
    setItems((prev) => [
      {
        id: generateId("test"),
        name: "Student / Parent Name",
        role: "Karate Student",
        rating: 5,
        quote: "Great training environment and supportive black-belt coaches!",
        image: "",
        avatarFallback: "SP",
        enabled: true,
      },
      ...prev,
    ]);
  };

  const handleSave = async () => {
    await updateSection("testimonials", items);
    showToast("Testimonials saved!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Testimonials Management</h3>
          <p className="text-xs text-slate-500">Add, edit, toggle, or upload student portraits for testimonials.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Testimonial
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
          >
            <Save className="w-4 h-4" /> Save Testimonials
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((t, idx) => (
          <div
            key={t.id}
            className={`rounded-xl border p-4 space-y-3 ${
              t.enabled !== false ? "bg-white border-slate-200" : "bg-slate-100 border-slate-200 opacity-70"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900">{t.name}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateItem(idx, { enabled: !(t.enabled !== false) })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border ${
                    t.enabled !== false ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {t.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {t.enabled !== false ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <ImageUploadField
              label="Student Photo (optional)"
              value={t.image || ""}
              onChange={(image) => updateItem(idx, { image })}
            />

            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={t.name}
                placeholder="Name"
                onChange={(e) => updateItem(idx, { name: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                value={t.role}
                placeholder="Role / Relation"
                onChange={(e) => updateItem(idx, { role: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <select
                value={t.rating || 5}
                onChange={(e) => updateItem(idx, { rating: Number(e.target.value) })}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) => updateItem(idx, { quote: e.target.value })}
                placeholder="Testimonial quote..."
                className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
