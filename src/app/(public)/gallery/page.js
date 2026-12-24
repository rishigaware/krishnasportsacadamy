"use client";

import { useState, useMemo, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Play, ExternalLink, Maximize2 } from "lucide-react";
import { useCMS } from "@/hooks";
import { SectionHeading } from "@/components/common/SectionHeading";

export default function GalleryPage() {
  const { cms } = useCMS();
  const { gallery } = cms;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const filteredImages = useMemo(() => {
    const imgs = gallery.images || [];
    if (selectedCategory === "All") return imgs;
    return imgs.filter((img) => img.category === selectedCategory);
  }, [gallery.images, selectedCategory]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % filteredImages.length);
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i - 1 + filteredImages.length) % filteredImages.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIdx, filteredImages.length]);

  const activePhoto = lightboxIdx !== null ? filteredImages[lightboxIdx] : null;

  return (
    <div>
      {/* Header */}
      <section className="relative py-14 sm:py-20 bg-slate-950 text-white overflow-hidden">
        <img
          src={gallery.heroImage || "/images/tournament-victory.jpg"}
          alt="Academy Gallery"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-400 mb-3">
            <span className="h-[2px] w-7 bg-amber-400" />
            {gallery.eyebrow || "Photo & Video Archive"}
          </div>
          <h1 className="font-display-theme uppercase font-bold text-3xl sm:text-6xl !text-white">
            {gallery.heroTitle || "Inside The Dojo"}
          </h1>
          <p className="mt-3 text-sm sm:text-lg text-white/80 max-w-2xl">
            {gallery.heroSubtitle || "Explore training sessions, belt grading milestones, junior batches, and tournament highlights from Krishna Sports Academy."}
          </p>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="public-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(gallery.categories || ["All"]).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIdx(null);
                  }}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold uppercase tracking-wider rounded-theme border transition"
                  style={{
                    backgroundColor: active ? "var(--theme-primary)" : "var(--theme-surface)",
                    color: active ? "#FFFFFF" : "var(--theme-text)",
                    borderColor: active ? "var(--theme-primary)" : "var(--theme-border)",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {filteredImages.length === 0 ? (
            <div className="card-theme p-12 text-center opacity-75">
              No photos found in &ldquo;{selectedCategory}&rdquo;. Add photos from the Admin CMS panel.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-theme bg-slate-900 text-left shadow-md focus:outline-none focus:ring-2"
                >
                  <img
                    src={img.image}
                    alt={img.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 group-hover:opacity-100 transition" />
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                      {img.category}
                    </span>
                    <p className="text-sm font-bold leading-snug">{img.title}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Video Gallery */}
      {(gallery.videos || []).length > 0 && (
        <section className="public-section" style={{ backgroundColor: "var(--theme-surface-alt)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionHeading
              eyebrow="Action Reels"
              title="Video Gallery"
              subtitle="Watch academy walkthroughs, sparring sessions, and championship highlights."
            />
            <div className="grid md:grid-cols-3 gap-6">
              {gallery.videos.map((vid) => (
                <a
                  key={vid.id}
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-theme overflow-hidden group block"
                >
                  <div className="relative aspect-video bg-slate-900 overflow-hidden">
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition group-hover:scale-110"
                        style={{ backgroundColor: "var(--theme-primary)" }}
                      >
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </div>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-xs font-mono">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--theme-primary)" }}>
                        {vid.category}
                      </span>
                      <h3 className="font-semibold text-sm leading-snug mt-0.5">{vid.title}</h3>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0 opacity-50 mt-1" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          {filteredImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + filteredImages.length) % filteredImages.length);
                }}
                className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/25 transition"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % filteredImages.length);
                }}
                className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/25 transition"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.image}
              alt={activePhoto.title}
              className="max-h-[72vh] w-auto mx-auto rounded-lg shadow-2xl object-contain"
            />
            <div className="text-white space-y-1">
              <p className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                {activePhoto.category} • {lightboxIdx + 1} / {filteredImages.length}
              </p>
              <h3 className="text-xl font-bold">{activePhoto.title}</h3>
              {activePhoto.description && (
                <p className="text-sm text-white/75 max-w-2xl mx-auto">{activePhoto.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
