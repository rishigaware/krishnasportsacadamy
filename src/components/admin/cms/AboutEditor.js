"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function AboutEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [about, setAbout] = useState(cms.about);

  const handleSave = async () => {
    await updateSection("about", about);
    showToast("About page content saved!", "success");
  };

  const addInstructor = () => {
    setAbout((a) => ({
      ...a,
      instructors: [
        ...(a.instructors || []),
        {
          id: generateId("inst"),
          name: "New Coach Name",
          role: "Martial Arts Instructor",
          rank: "Black Belt",
          experience: "5+ Years",
          image: "/images/instructor-karate.jpg",
          bio: "Coach biography.",
          specialties: ["Kata", "Conditioning"],
        },
      ],
    }));
  };

  const updateInstructor = (idx, patch) => {
    setAbout((a) => ({
      ...a,
      instructors: a.instructors.map((inst, i) => (i === idx ? { ...inst, ...patch } : inst)),
    }));
  };

  const addAchievement = () => {
    setAbout((a) => ({
      ...a,
      achievements: [
        ...(a.achievements || []),
        { id: generateId("ach"), year: "2026", title: "Championship Award", event: "State Tournament", metric: "Gold Medal" },
      ],
    }));
  };

  const updateAchievement = (idx, patch) => {
    setAbout((a) => ({
      ...a,
      achievements: a.achievements.map((ach, i) => (i === idx ? { ...ach, ...patch } : ach)),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">About Page Management</h3>
          <p className="text-xs text-slate-500">Edit story, mission, vision, instructors, and academy achievements.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Save className="w-4 h-4" /> Save About Page
        </button>
      </div>

      {/* Hero & Intro */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
        <ImageUploadField
          label="About Hero Image"
          value={about.heroImage}
          onChange={(heroImage) => setAbout((a) => ({ ...a, heroImage }))}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Title</label>
            <input
              type="text"
              value={about.heroTitle}
              onChange={(e) => setAbout((a) => ({ ...a, heroTitle: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Subtitle</label>
            <textarea
              rows={2}
              value={about.heroSubtitle}
              onChange={(e) => setAbout((a) => ({ ...a, heroSubtitle: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Introduction Heading</label>
            <input
              type="text"
              value={about.introHeading}
              onChange={(e) => setAbout((a) => ({ ...a, introHeading: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Introduction Text</label>
            <textarea
              rows={3}
              value={about.introText}
              onChange={(e) => setAbout((a) => ({ ...a, introText: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mission</label>
            <textarea
              rows={3}
              value={about.missionText}
              onChange={(e) => setAbout((a) => ({ ...a, missionText: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Vision</label>
            <textarea
              rows={3}
              value={about.visionText}
              onChange={(e) => setAbout((a) => ({ ...a, visionText: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Instructors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm uppercase tracking-wider text-slate-700">Instructors ({about.instructors.length})</h4>
          <button
            type="button"
            onClick={addInstructor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add Instructor
          </button>
        </div>
        <div className="space-y-4">
          {about.instructors.map((inst, idx) => (
            <div key={inst.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{inst.name}</span>
                <button
                  type="button"
                  onClick={() => setAbout((a) => ({ ...a, instructors: a.instructors.filter((_, i) => i !== idx) }))}
                  className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <ImageUploadField
                label="Instructor Photo"
                value={inst.image}
                onChange={(image) => updateInstructor(idx, { image })}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={inst.name}
                  placeholder="Name"
                  onChange={(e) => updateInstructor(idx, { name: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={inst.role}
                  placeholder="Role"
                  onChange={(e) => updateInstructor(idx, { role: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={inst.rank}
                  placeholder="Rank / Belt"
                  onChange={(e) => updateInstructor(idx, { rank: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={inst.experience}
                  placeholder="Experience"
                  onChange={(e) => updateInstructor(idx, { experience: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  value={inst.bio}
                  placeholder="Short bio"
                  onChange={(e) => updateInstructor(idx, { bio: e.target.value })}
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm uppercase tracking-wider text-slate-700">Achievements ({about.achievements.length})</h4>
          <button
            type="button"
            onClick={addAchievement}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add Achievement
          </button>
        </div>
        <div className="space-y-2">
          {about.achievements.map((ach, idx) => (
            <div key={ach.id} className="grid sm:grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
              <input
                type="text"
                value={ach.year}
                onChange={(e) => updateAchievement(idx, { year: e.target.value })}
                placeholder="Year"
                className="sm:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={ach.title}
                onChange={(e) => updateAchievement(idx, { title: e.target.value })}
                placeholder="Title"
                className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={ach.event}
                onChange={(e) => updateAchievement(idx, { event: e.target.value })}
                placeholder="Event"
                className="sm:col-span-3 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={ach.metric}
                onChange={(e) => updateAchievement(idx, { metric: e.target.value })}
                placeholder="Metric"
                className="sm:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setAbout((a) => ({ ...a, achievements: a.achievements.filter((_, i) => i !== idx) }))}
                className="sm:col-span-1 p-1.5 rounded text-rose-600 hover:bg-rose-50 justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
