"use client";

import { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { fileToDataUrl, validateFile } from "@/utils/validators";

/**
 * Reusable local image uploader for CMS panels.
 * Converts valid images into a local preview data URL or accepts an external/local path URL.
 */
export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = "/images/karate-class.jpg or https://...",
  hint = "Upload JPG/PNG/WEBP (max 3 MB) or paste an image URL.",
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    const check = validateFile(file, { allowPdf: false });
    if (!check.valid) {
      setError(check.error);
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      onChange(dataUrl);
    } catch {
      setError("Failed to preview image.");
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label}
        </label>
      )}
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 relative">
          {value ? (
            <>
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition"
                aria-label="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-400" />
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-sm font-medium shrink-0 transition"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFile}
            />
          </div>
          {error ? (
            <p className="text-xs text-rose-600 font-medium">{error}</p>
          ) : (
            <p className="text-xs text-slate-500">{hint}</p>
          )}
        </div>
      </div>
    </div>
  );
}
