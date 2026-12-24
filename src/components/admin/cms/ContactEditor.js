"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";

export function ContactEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [contact, setContact] = useState(cms.contact);

  const updateSocial = (idx, patch) => {
    setContact((c) => ({
      ...c,
      socials: c.socials.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const handleSave = async () => {
    await updateSection("contact", contact);
    showToast("Contact details & social links saved!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Contact &amp; Social Media</h3>
          <p className="text-xs text-slate-500">Update address, phone, WhatsApp, map embed URL, and social links.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Contact Info
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <ImageUploadField
            label="Contact Page Hero Image"
            value={contact.heroImage || "/images/academy-dojo.jpg"}
            onChange={(heroImage) => setContact((c) => ({ ...c, heroImage }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Page Heading</label>
          <input
            type="text"
            value={contact.heading}
            onChange={(e) => setContact((c) => ({ ...c, heading: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Page Subtitle</label>
          <input
            type="text"
            value={contact.subtitle || ""}
            onChange={(e) => setContact((c) => ({ ...c, subtitle: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
          <textarea
            rows={2}
            value={contact.address}
            onChange={(e) => setContact((c) => ({ ...c, address: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Phone</label>
          <input
            type="text"
            value={contact.phone}
            onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Alternative Phone</label>
          <input
            type="text"
            value={contact.altPhone || ""}
            onChange={(e) => setContact((c) => ({ ...c, altPhone: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
          <input
            type="email"
            value={contact.email}
            onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number (digits only)</label>
          <input
            type="text"
            value={contact.whatsappNumber}
            onChange={(e) => setContact((c) => ({ ...c, whatsappNumber: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Default Message</label>
          <input
            type="text"
            value={contact.whatsappMessage || ""}
            onChange={(e) => setContact((c) => ({ ...c, whatsappMessage: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Training Hours</label>
          <input
            type="text"
            value={contact.hours}
            onChange={(e) => setContact((c) => ({ ...c, hours: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Google Maps Embed URL</label>
          <input
            type="text"
            value={contact.mapEmbedUrl || ""}
            onChange={(e) => setContact((c) => ({ ...c, mapEmbedUrl: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">Social Media Links</h4>
        {(contact.socials || []).map((soc, idx) => (
          <div key={soc.id} className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <label className="inline-flex items-center gap-2 text-sm font-semibold w-32 shrink-0">
              <input
                type="checkbox"
                checked={soc.enabled !== false}
                onChange={(e) => updateSocial(idx, { enabled: e.target.checked })}
                className="w-4 h-4 accent-rose-600"
              />
              {soc.platform}
            </label>
            <input
              type="text"
              value={soc.url}
              onChange={(e) => updateSocial(idx, { url: e.target.value })}
              className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
