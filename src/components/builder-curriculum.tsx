"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SAMPLE_VIDEO, makeKey } from "@/components/builder-types";
import type { LocalLecture, LocalResource, LocalSection } from "@/components/builder-types";

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/30 hover:text-ink disabled:pointer-events-none disabled:opacity-35",
        danger && "hover:border-coral/40 hover:bg-coral/5 hover:text-coral"
      )}
    >
      {children}
    </button>
  );
}

export function BuilderCurriculum({
  sections,
  setSections,
}: {
  sections: LocalSection[];
  setSections: React.Dispatch<React.SetStateAction<LocalSection[]>>;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggleLecture(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function addSection() {
    setSections((prev) => [...prev, { key: makeKey("sec"), id: null, title: "", lectures: [] }]);
  }

  function patchSection(key: string, patch: Partial<LocalSection>) {
    setSections((prev) => prev.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  }

  function removeSection(key: string) {
    if (!window.confirm("Remove this section and all of its lessons? This is permanent once you save.")) return;
    setSections((prev) => prev.filter((s) => s.key !== key));
  }

  function moveSection(index: number, dir: -1 | 1) {
    setSections((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addLecture(sectionKey: string) {
    const key = makeKey("lec");
    setSections((prev) =>
      prev.map((s) =>
        s.key === sectionKey
          ? {
              ...s,
              lectures: [
                ...s.lectures,
                {
                  key,
                  id: null,
                  title: "",
                  description: "",
                  videoUrl: "",
                  durationSeconds: 0,
                  isPreview: false,
                  resources: [],
                },
              ],
            }
          : s
      )
    );
    setExpanded((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }

  function patchLecture(sectionKey: string, lectureKey: string, patch: Partial<LocalLecture>) {
    setSections((prev) =>
      prev.map((s) =>
        s.key !== sectionKey
          ? s
          : { ...s, lectures: s.lectures.map((l) => (l.key === lectureKey ? { ...l, ...patch } : l)) }
      )
    );
  }

  function removeLecture(sectionKey: string, lectureKey: string) {
    setSections((prev) =>
      prev.map((s) =>
        s.key === sectionKey ? { ...s, lectures: s.lectures.filter((l) => l.key !== lectureKey) } : s
      )
    );
  }

  function moveLecture(sectionKey: string, index: number, dir: -1 | 1) {
    setSections((prev) =>
      prev.map((s) => {
        if (s.key !== sectionKey) return s;
        const target = index + dir;
        if (target < 0 || target >= s.lectures.length) return s;
        const nextLectures = [...s.lectures];
        [nextLectures[index], nextLectures[target]] = [nextLectures[target], nextLectures[index]];
        return { ...s, lectures: nextLectures };
      })
    );
  }

  function addResource(sectionKey: string, lectureKey: string) {
    setSections((prev) =>
      prev.map((s) =>
        s.key !== sectionKey
          ? s
          : {
              ...s,
              lectures: s.lectures.map((l) =>
                l.key !== lectureKey
                  ? l
                  : { ...l, resources: [...l.resources, { key: makeKey("res"), title: "", url: "", type: "link" }] }
              ),
            }
      )
    );
  }

  function patchResource(sectionKey: string, lectureKey: string, resourceKey: string, patch: Partial<LocalResource>) {
    setSections((prev) =>
      prev.map((s) =>
        s.key !== sectionKey
          ? s
          : {
              ...s,
              lectures: s.lectures.map((l) =>
                l.key !== lectureKey
                  ? l
                  : { ...l, resources: l.resources.map((r) => (r.key === resourceKey ? { ...r, ...patch } : r)) }
              ),
            }
      )
    );
  }

  function removeResource(sectionKey: string, lectureKey: string, resourceKey: string) {
    setSections((prev) =>
      prev.map((s) =>
        s.key !== sectionKey
          ? s
          : {
              ...s,
              lectures: s.lectures.map((l) =>
                l.key !== lectureKey ? l : { ...l, resources: l.resources.filter((r) => r.key !== resourceKey) }
              ),
            }
      )
    );
  }

  const totalLessons = sections.reduce((n, s) => n + s.lectures.length, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Curriculum</p>
          <h2 className="mt-1.5 font-display text-3xl leading-none font-bold">Structure your lessons</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Group lessons into sections. Students see them in this order. Add a video URL, duration, and optional
            resources to each lesson. Use the arrows to reorder.
          </p>
        </div>
        <button type="button" onClick={addSection} className="btn btn-primary btn-sm shrink-0">
          <Plus className="h-3.5 w-3.5" /> Add section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
            <Layers className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">No sections yet</h3>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            Start with a section like &quot;Getting started&quot; or &quot;Core concepts&quot;, then add your first
            lesson inside it.
          </p>
          <button type="button" onClick={addSection} className="btn btn-primary btn-sm mt-4">
            <Plus className="h-3.5 w-3.5" /> Create first section
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, si) => {
            const lessonsBefore = sections.slice(0, si).reduce((n, s) => n + s.lectures.length, 0);
            return (
              <div key={section.key} className="card overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-line bg-surface/60 p-4 sm:flex-row sm:items-center">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-ink font-display text-xs font-bold text-brand">
                    {String(si + 1).padStart(2, "0")}
                  </span>
                  <input
                    value={section.title}
                    onChange={(e) => patchSection(section.key, { title: e.target.value })}
                    maxLength={160}
                    placeholder="Section title, e.g. Getting started"
                    className="input h-10 flex-1 font-extrabold"
                    aria-label={`Section ${si + 1} title`}
                  />
                  <div className="flex items-center gap-1.5">
                    <IconBtn label="Move section up" onClick={() => moveSection(si, -1)} disabled={si === 0}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </IconBtn>
                    <IconBtn
                      label="Move section down"
                      onClick={() => moveSection(si, 1)}
                      disabled={si === sections.length - 1}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </IconBtn>
                    <IconBtn label="Remove section" onClick={() => removeSection(section.key)} danger>
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconBtn>
                  </div>
                </div>

                <div className="space-y-2.5 p-4">
                  {section.lectures.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-line px-4 py-6 text-center">
                      <p className="text-xs font-bold text-muted">No lessons in this section yet.</p>
                      <p className="mt-1 text-[11px] text-muted/80">
                        Add a lesson and paste an HLS (.m3u8) or MP4 video URL.
                      </p>
                    </div>
                  ) : (
                    section.lectures.map((lecture, li) => {
                      const isOpen = expanded.has(lecture.key);
                      const lessonNumber = lessonsBefore + li + 1;
                      const minutes = Math.round(lecture.durationSeconds / 60);
                      return (
                        <div key={lecture.key} className="rounded-2xl border border-line bg-card">
                          <div className="flex items-center gap-2 p-2.5 sm:p-3">
                            <button
                              type="button"
                              onClick={() => toggleLecture(lecture.key)}
                              aria-label={isOpen ? "Collapse lesson" : "Expand lesson"}
                              aria-expanded={isOpen}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-muted transition-colors hover:text-ink"
                            >
                              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                            </button>
                            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line font-display text-[10px] font-bold text-muted sm:flex">
                              {String(lessonNumber).padStart(2, "0")}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleLecture(lecture.key)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="truncate text-sm font-extrabold">
                                {lecture.title.trim() || "Untitled lesson"}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-muted">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {minutes} min
                                </span>
                                <span className={lecture.videoUrl.trim() ? "text-[#5f8a00]" : "text-coral"}>
                                  {lecture.videoUrl.trim() ? "Video added" : "No video"}
                                </span>
                                {lecture.isPreview && (
                                  <span className="rounded-full bg-brand/20 px-1.5 py-0.5 text-[9px] font-extrabold text-[#5f8a00]">
                                    Preview
                                  </span>
                                )}
                              </p>
                            </button>
                            <div className="flex shrink-0 items-center gap-1">
                              <IconBtn
                                label="Move lesson up"
                                onClick={() => moveLecture(section.key, li, -1)}
                                disabled={li === 0}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </IconBtn>
                              <IconBtn
                                label="Move lesson down"
                                onClick={() => moveLecture(section.key, li, 1)}
                                disabled={li === section.lectures.length - 1}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </IconBtn>
                              <IconBtn label="Remove lesson" onClick={() => removeLecture(section.key, lecture.key)} danger>
                                <Trash2 className="h-3.5 w-3.5" />
                              </IconBtn>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="space-y-4 border-t border-line p-4">
                              <div>
                                <label
                                  htmlFor={`lec-title-${lecture.key}`}
                                  className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase"
                                >
                                  Lesson title <span className="text-coral">*</span>
                                </label>
                                <input
                                  id={`lec-title-${lecture.key}`}
                                  value={lecture.title}
                                  onChange={(e) => patchLecture(section.key, lecture.key, { title: e.target.value })}
                                  maxLength={160}
                                  placeholder="e.g. Setting up your dev environment"
                                  className="input"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor={`lec-video-${lecture.key}`}
                                  className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase"
                                >
                                  Video URL <span className="text-coral">*</span>
                                </label>
                                <input
                                  id={`lec-video-${lecture.key}`}
                                  value={lecture.videoUrl}
                                  onChange={(e) => patchLecture(section.key, lecture.key, { videoUrl: e.target.value })}
                                  placeholder="https://…/lesson.m3u8 or https://…/lesson.mp4"
                                  className="input"
                                />
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold text-muted">
                                  <span>Paste an HLS (.m3u8) or MP4 URL.</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      patchLecture(section.key, lecture.key, { videoUrl: SAMPLE_VIDEO })
                                    }
                                    className="font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:decoration-ink"
                                  >
                                    Use sample HLS stream
                                  </button>
                                </div>
                              </div>

                              <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                  <label
                                    htmlFor={`lec-duration-${lecture.key}`}
                                    className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase"
                                  >
                                    Duration (minutes)
                                  </label>
                                  <input
                                    id={`lec-duration-${lecture.key}`}
                                    type="number"
                                    min={0}
                                    step={1}
                                    inputMode="numeric"
                                    value={minutes}
                                    onChange={(e) => {
                                      const m = Math.max(0, Math.round(Number(e.target.value) || 0));
                                      patchLecture(section.key, lecture.key, { durationSeconds: m * 60 });
                                    }}
                                    className="input"
                                  />
                                </div>
                                <div className="flex items-end">
                                  <label className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
                                    <span>
                                      <span className="block text-xs font-extrabold">Free preview lesson</span>
                                      <span className="mt-0.5 block text-[10px] leading-snug font-medium text-muted">
                                        Anyone can watch this lesson before enrolling
                                      </span>
                                    </span>
                                    <input
                                      type="checkbox"
                                      checked={lecture.isPreview}
                                      onChange={(e) =>
                                        patchLecture(section.key, lecture.key, { isPreview: e.target.checked })
                                      }
                                      className="h-4 w-4 shrink-0 accent-[#5f8a00]"
                                    />
                                  </label>
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor={`lec-desc-${lecture.key}`}
                                  className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase"
                                >
                                  Description <span className="font-semibold text-muted normal-case">(optional)</span>
                                </label>
                                <textarea
                                  id={`lec-desc-${lecture.key}`}
                                  value={lecture.description}
                                  onChange={(e) =>
                                    patchLecture(section.key, lecture.key, { description: e.target.value })
                                  }
                                  rows={3}
                                  maxLength={2000}
                                  placeholder="A sentence or two on what this lesson covers…"
                                  className="input resize-y"
                                />
                              </div>

                              <div className="rounded-2xl bg-surface/70 p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-extrabold">Lesson resources</p>
                                    <p className="mt-0.5 text-[10px] text-muted">
                                      Links, code repos, PDFs, or templates (optional).
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => addResource(section.key, lecture.key)}
                                    className="btn btn-outline btn-sm shrink-0"
                                  >
                                    <Plus className="h-3 w-3" /> Add
                                  </button>
                                </div>
                                {lecture.resources.length > 0 && (
                                  <div className="mt-3 space-y-2">
                                    {lecture.resources.map((resource) => (
                                      <div
                                        key={resource.key}
                                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                                      >
                                        <input
                                          value={resource.title}
                                          onChange={(e) =>
                                            patchResource(section.key, lecture.key, resource.key, {
                                              title: e.target.value,
                                            })
                                          }
                                          maxLength={160}
                                          placeholder="Resource title"
                                          className="input h-10 sm:w-44"
                                          aria-label="Resource title"
                                        />
                                        <input
                                          value={resource.url}
                                          onChange={(e) =>
                                            patchResource(section.key, lecture.key, resource.key, {
                                              url: e.target.value,
                                            })
                                          }
                                          maxLength={3000}
                                          placeholder="https://…"
                                          className="input h-10 flex-1"
                                          aria-label="Resource URL"
                                        />
                                        <IconBtn
                                          label="Remove resource"
                                          onClick={() => removeResource(section.key, lecture.key, resource.key)}
                                          danger
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </IconBtn>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}

                  <button
                    type="button"
                    onClick={() => addLecture(section.key)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-3 text-xs font-extrabold text-muted transition-colors hover:border-ink/30 hover:bg-surface hover:text-ink"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add lesson
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
        <span>
          {sections.length} section{sections.length === 1 ? "" : "s"}
        </span>
        <span>
          {totalLessons} lesson{totalLessons === 1 ? "" : "s"}
        </span>
        <span>Every lesson needs a video URL before submitting</span>
      </div>
    </div>
  );
}
