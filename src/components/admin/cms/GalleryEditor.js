"use client";

import { useState } from "react";
import { Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function GalleryEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [gallery, setGallery] = useState(cms.gallery);
  const [newCategory, setNewCategory] = useState("");

  const addCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed || gallery.categories.includes(trimmed)) return;
    setGallery((g) => ({ ...g, categories: [...g.categories, trimmed] }));
    setNewCategory("");
  };

  const removeCategory = (cat) => {
    if (cat === "All") return;
    setGallery((g) => ({ ...g, categories: g.categories.filter((c) => c !== cat) }));
  };

  const addImage = () => {
    setGallery((g) => ({
      ...g,
      images: [
        {
          id: generateId("gal"),
          title: "New Training Photo",
          category: g.categories[1] || "Karate",
          image: "/images/karate-class.jpg",
          description: "",
        },
        ...(g.images || []),
      ],
    }));
  };

  const moveImage = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= gallery.images.length) return;
    const copy = [...gallery.images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setGallery((g) => ({ ...g, images: copy }));
  };

  const updateImage = (idx, patch) => {
    setGallery((g) => ({
      ...g,
      images: g.images.map((img, i) => (i === idx ? { ...img, ...patch } : img)),
    }));
  };

  const addVideo = () => {
    setGallery((g) => ({
      ...g,
      videos: [
        ...(g.videos || []),
        {
          id: generateId("vid"),
          title: "New Highlight Video",
          duration: "02:30",
          thumbnail: "/images/academy-dojo.jpg",
          url: "https://www.youtube.com",
          category: "Tournaments",
        },
      ],
    }));
  };

  const updateVideo = (idx, patch) => {
    setGallery((g) => ({
      ...g,
      videos: g.videos.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    }));
  };

  const handleSave = async () => {
    await updateSection("gallery", gallery);
    showToast("Gallery images, categories & videos saved!", "success");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Gallery &amp; Video Management</h3>
          <p className="text-xs text-slate-500">Upload photos, organize categories, reorder items, and manage video links.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save Gallery
        </button>
      </div>

      {/* Page Banner */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Gallery Page Hero Banner</h4>
        <ImageUploadField
          label="Hero Background Image"
          value={gallery.heroImage || "/images/tournament-victory.jpg"}
          onChange={(val) => setGallery((g) => ({ ...g, heroImage: val }))}
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={gallery.eyebrow || ""}
            placeholder="Eyebrow (e.g. Photo & Video Archive)"
            onChange={(e) => setGallery((g) => ({ ...g, eyebrow: e.target.value }))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
          <input
            type="text"
            value={gallery.heroTitle || ""}
            placeholder="Hero Title (e.g. Inside The Dojo)"
            onChange={(e) => setGallery((g) => ({ ...g, heroTitle: e.target.value }))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
          />
          <input
            type="text"
            value={gallery.heroSubtitle || ""}
            placeholder="Hero Subtitle"
            onChange={(e) => setGallery((g) => ({ ...g, heroSubtitle: e.target.value }))}
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Categories</h4>
        <div className="flex flex-wrap gap-2">
          {(gallery.categories || []).map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-semibold text-slate-700"
            >
              {cat}
              {cat !== "All" && (
                <button
                  type="button"
                  onClick={() => removeCategory(cat)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-w-sm">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={addCategory}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
          >
            Add
          </button>
        </div>
      </div>

      {/* Images */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Photos ({gallery.images.length})
          </h4>
          <button
            type="button"
            onClick={addImage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add Photo
          </button>
        </div>
        <div className="space-y-3">
          {(gallery.images || []).map((img, idx) => (
            <div key={img.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500">#{idx + 1} • {img.title}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="p-1.5 rounded border disabled:opacity-30">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === gallery.images.length - 1} className="p-1.5 rounded border disabled:opacity-30">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGallery((g) => ({ ...g, images: g.images.filter((_, i) => i !== idx) }))}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <ImageUploadField
                label="Image Source"
                value={img.image}
                onChange={(val) => updateImage(idx, { image: val })}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={img.title}
                  onChange={(e) => updateImage(idx, { title: e.target.value })}
                  placeholder="Image title"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <select
                  value={img.category}
                  onChange={(e) => updateImage(idx, { category: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
                >
                  {(gallery.categories || []).filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={img.description || ""}
                  onChange={(e) => updateImage(idx, { description: e.target.value })}
                  placeholder="Caption / description"
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Videos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Video Links ({(gallery.videos || []).length})
          </h4>
          <button
            type="button"
            onClick={addVideo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add Video
          </button>
        </div>
        <div className="space-y-2.5">
          {(gallery.videos || []).map((vid, idx) => (
            <div key={vid.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
              <div className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={vid.title}
                  onChange={(e) => updateVideo(idx, { title: e.target.value })}
                  placeholder="Video title"
                  className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={vid.url}
                  onChange={(e) => updateVideo(idx, { url: e.target.value })}
                  placeholder="YouTube / video URL"
                  className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={vid.duration}
                  onChange={(e) => updateVideo(idx, { duration: e.target.value })}
                  placeholder="03:00"
                  className="sm:col-span-1 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={vid.category}
                  onChange={(e) => updateVideo(idx, { category: e.target.value })}
                  placeholder="Category"
                  className="sm:col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setGallery((g) => ({ ...g, videos: g.videos.filter((_, i) => i !== idx) }))}
                  className="sm:col-span-1 p-1.5 rounded text-rose-600 hover:bg-rose-50 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <ImageUploadField
                label="Video Thumbnail"
                value={vid.thumbnail || ""}
                onChange={(val) => updateVideo(idx, { thumbnail: val })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
