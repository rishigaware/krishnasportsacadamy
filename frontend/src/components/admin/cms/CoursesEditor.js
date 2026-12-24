"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { useCMS, useToast } from "@/hooks";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { generateId } from "@/utils/formatters";

export function CoursesEditor() {
  const { cms, updateSection } = useCMS();
  const { showToast } = useToast();
  const [courses, setCourses] = useState(cms.courses || []);

  const updateCourse = (idx, patch) => {
    setCourses((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      {
        id: generateId("course"),
        slug: `program-${Date.now().toString(36)}`,
        category: "Karate",
        name: "New Training Program",
        shortDescription: "Short summary shown on the homepage.",
        description: "Full detailed program description.",
        image: "/images/karate-class.jpg",
        eligibility: "Open to all beginners.",
        ageGroup: "Ages 6+",
        duration: "60 mins / session",
        batches: ["Evening Batch: 5:00 PM – 6:00 PM (Mon, Wed, Fri)"],
        fee: 1500,
        feeLabel: "₹1,500 / month",
        admissionFee: "₹1,000 registration",
        benefits: ["Certified coaching", "Fitness & self-defense"],
        enabled: true,
      },
    ]);
  };

  const removeCourse = (idx) => {
    if (!window.confirm("Delete this course?")) return;
    setCourses((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    await updateSection("courses", courses);
    showToast("Courses saved and updated on public site!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Course Management</h3>
          <p className="text-xs text-slate-500">Add, edit, toggle, or remove Karate &amp; Taekwondo programs.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addCourse}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Course
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
          >
            <Save className="w-4 h-4" /> Save Courses
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {courses.map((course, idx) => (
          <div
            key={course.id}
            className={`rounded-xl border p-5 space-y-4 ${
              course.enabled !== false ? "bg-white border-slate-200" : "bg-slate-100 border-slate-200 opacity-75"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold uppercase">
                  {course.category}
                </span>
                <span className="font-bold text-slate-900">{course.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCourse(idx, { enabled: !(course.enabled !== false) })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border ${
                    course.enabled !== false
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-200 text-slate-600 border-slate-300"
                  }`}
                >
                  {course.enabled !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {course.enabled !== false ? "Active" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => removeCourse(idx)}
                  className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <ImageUploadField
              label="Course Image"
              value={course.image}
              onChange={(image) => updateCourse(idx, { image })}
            />

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Course Name</label>
                <input
                  type="text"
                  value={course.name}
                  onChange={(e) => updateCourse(idx, { name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <select
                  value={course.category}
                  onChange={(e) => updateCourse(idx, { category: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="Karate">Karate</option>
                  <option value="Taekwondo">Taekwondo</option>
                  <option value="Both">Both</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Fee Label</label>
                <input
                  type="text"
                  value={course.feeLabel}
                  onChange={(e) => updateCourse(idx, { feeLabel: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Age Group</label>
                <input
                  type="text"
                  value={course.ageGroup}
                  onChange={(e) => updateCourse(idx, { ageGroup: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Duration</label>
                <input
                  type="text"
                  value={course.duration}
                  onChange={(e) => updateCourse(idx, { duration: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={course.description}
                  onChange={(e) => updateCourse(idx, { description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Batch Timings (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(course.batches || []).join("\n")}
                  onChange={(e) =>
                    updateCourse(idx, {
                      batches: e.target.value.split("\n").filter((l) => l.trim() !== ""),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Benefits (one per line)
                </label>
                <textarea
                  rows={2}
                  value={(course.benefits || []).join("\n")}
                  onChange={(e) =>
                    updateCourse(idx, {
                      benefits: e.target.value.split("\n").filter((l) => l.trim() !== ""),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
