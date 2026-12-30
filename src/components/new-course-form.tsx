"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { CATEGORIES, DIFFICULTIES, LANGUAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "@/components/course-art";

export function NewCourseForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0].slug);
  const [difficulty, setDifficulty] = useState<string>(DIFFICULTIES[0]);
  const [language, setLanguage] = useState<string>(LANGUAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3) {
      setError("Give your course a title of at least 3 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/instructor/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleanTitle, category, difficulty, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not create your course. Please try again.");
      router.push(`/instructor/courses/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-7" noValidate>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-[#5f8a00]" />
        <p className="eyebrow">Start a draft</p>
      </div>
      <h2 className="mt-2 font-display text-3xl leading-none font-bold">The basics first</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        You can change everything later. This just creates your private draft and opens the course builder.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="course-title" className="text-xs font-extrabold tracking-wide text-ink uppercase">
              Course title <span className="text-coral">*</span>
            </label>
            <span className="text-[10px] font-bold text-muted">{title.length}/120</span>
          </div>
          <input
            id="course-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="e.g. Freelance Web Development Bootcamp"
            className="input"
            autoFocus
            disabled={loading}
          />
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            Be specific about the outcome. Great titles name the skill and the result.
          </p>
        </div>

        <div>
          <label htmlFor="course-category" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
            Category
          </label>
          <select
            id="course-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input"
            disabled={loading}
          >
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            {CATEGORIES.find((c) => c.slug === category)?.blurb}
          </p>
        </div>

        <div>
          <span className="mb-2 block text-xs font-extrabold tracking-wide text-ink uppercase">Difficulty</span>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-xs font-extrabold transition-colors",
                  difficulty === d
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-card text-ink hover:border-ink/30"
                )}
                disabled={loading}
                aria-pressed={difficulty === d}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="course-language" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
            Language
          </label>
          <select
            id="course-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input"
            disabled={loading}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className="btn btn-primary btn-lg mt-6 w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Creating your draft…
          </>
        ) : (
          <>
            Create draft &amp; open builder <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
      <p className="mt-3 text-center text-[11px] font-medium text-muted">
        Nothing is published yet. You control when to submit for review.
      </p>

      {/* Live preview */}
      <div className="mt-7 border-t border-line pt-6">
        <p className="eyebrow">Catalog preview</p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface/60">
          <CourseArt
            category={category}
            title={title.trim() || "Your course title"}
            className="aspect-[16/9] w-full"
            titleClassName="line-clamp-2"
          />
          <div className="flex items-center justify-between gap-3 p-3.5">
            <div className="min-w-0">
              <p className="line-clamp-1 text-sm font-extrabold">{title.trim() || "Your course title"}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-muted">
                {difficulty} · {language}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] font-extrabold text-muted uppercase">
              Draft
            </span>
          </div>
        </div>
      </div>
    </form>
  );
}
