"use client";

import { useState } from "react";
import { Plus, Tag, Upload, X } from "lucide-react";
import { CATEGORIES, DIFFICULTIES, LANGUAGES, formatPKR } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "@/components/course-art";
import type { BasicsState } from "@/components/builder-types";

function TagInput({
  label,
  hint,
  tags,
  onChange,
  placeholder,
  max,
}: {
  label: string;
  hint?: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  max: number;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const value = draft.trim().replace(/,+$/, "").trim();
    if (!value) {
      setDraft("");
      return;
    }
    if (tags.length >= max) return;
    if (!tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
      onChange([...tags, value]);
    }
    setDraft("");
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold tracking-wide text-ink uppercase">{label}</span>
        <span className="text-[10px] font-bold text-muted">
          {tags.length}/{max}
        </span>
      </div>
      {hint && <p className="mb-2 text-[11px] leading-relaxed text-muted">{hint}</p>}
      {tags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-surface py-1 pr-1 pl-2.5 text-[11px] font-extrabold text-ink"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                className="flex h-4 w-4 items-center justify-center rounded-full text-muted transition-colors hover:bg-card hover:text-coral"
                aria-label={`Remove ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          maxLength={60}
          placeholder={placeholder}
          className="input h-10 flex-1"
          disabled={tags.length >= max}
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim() || tags.length >= max}
          className="btn btn-outline btn-sm shrink-0"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </div>
  );
}

export function BuilderBasics({
  value,
  onChange,
}: {
  value: BasicsState;
  onChange: (patch: Partial<BasicsState>) => void;
}) {
  const [thumbError, setThumbError] = useState<string | null>(null);

  function handleThumbFile(file: File | undefined) {
    if (!file) return;
    setThumbError(null);
    if (!file.type.startsWith("image/")) {
      setThumbError("Please upload an image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setThumbError("Thumbnail must be smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange({ thumbnail: String(reader.result ?? "") });
    reader.onerror = () => setThumbError("Could not read that image. Please try another file.");
    reader.readAsDataURL(file);
  }

  const priceNumber = Math.max(0, Math.round(Number(value.price) || 0));
  const originalNumber =
    value.originalPrice.trim() === "" ? null : Math.max(0, Math.round(Number(value.originalPrice) || 0));
  const discountPercent =
    originalNumber && originalNumber > priceNumber
      ? priceNumber === 0
        ? 100
        : Math.round(((originalNumber - priceNumber) / originalNumber) * 100)
      : 0;
  const thumbIsUpload = Boolean(value.thumbnail?.startsWith("data:"));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
      <div className="space-y-5">
        <div className="card p-5 sm:p-6">
          <p className="eyebrow">Course details</p>
          <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Make a clear first impression</h2>

          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="builder-title" className="text-xs font-extrabold tracking-wide text-ink uppercase">
                  Title <span className="text-coral">*</span>
                </label>
                <span className="text-[10px] font-bold text-muted">{value.title.length}/140</span>
              </div>
              <input
                id="builder-title"
                value={value.title}
                onChange={(e) => onChange({ title: e.target.value })}
                maxLength={140}
                placeholder="e.g. Freelance Web Development Bootcamp"
                className="input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="builder-subtitle" className="text-xs font-extrabold tracking-wide text-ink uppercase">
                  Subtitle
                </label>
                <span className={cn("text-[10px] font-bold", value.subtitle.trim().length < 10 ? "text-muted" : "text-[#5f8a00]")}>
                  {value.subtitle.length}/200 {value.subtitle.trim().length < 10 ? "· min 10 to submit" : ""}
                </span>
              </div>
              <input
                id="builder-subtitle"
                value={value.subtitle}
                onChange={(e) => onChange({ subtitle: e.target.value })}
                maxLength={200}
                placeholder="One sentence on the outcome students will get"
                className="input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="builder-description" className="text-xs font-extrabold tracking-wide text-ink uppercase">
                  Description
                </label>
                <span className={cn("text-[10px] font-bold", value.description.trim().length < 30 ? "text-muted" : "text-[#5f8a00]")}>
                  {value.description.length}/6000 {value.description.trim().length < 30 ? "· min 30 to submit" : ""}
                </span>
              </div>
              <textarea
                id="builder-description"
                value={value.description}
                onChange={(e) => onChange({ description: e.target.value })}
                rows={7}
                maxLength={6000}
                placeholder="What is this course, who is it for, and what will students walk away with?"
                className="input resize-y"
              />
            </div>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <p className="eyebrow">Learning outcomes</p>
          <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">What students will learn</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            One outcome per line. Keep each item specific and measurable — aim for 4–8 bullets.
          </p>
          <textarea
            value={value.whatYouWillLearn}
            onChange={(e) => onChange({ whatYouWillLearn: e.target.value })}
            rows={6}
            placeholder={"Build a full-stack app from scratch\nWrite clean, reusable React components\nDeploy projects with confidence"}
            className="input mt-3 resize-y"
            aria-label="What students will learn"
          />
          <div className="mt-5 border-t border-line pt-5">
            <p className="text-xs font-extrabold tracking-wide text-ink uppercase">Requirements</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              One prerequisite per line. A laptop and basic familiarity is usually enough — say what they truly need.
            </p>
            <textarea
              value={value.requirements}
              onChange={(e) => onChange({ requirements: e.target.value })}
              rows={4}
              placeholder={"A computer with internet access\nNo prior coding experience needed"}
              className="input mt-2 resize-y"
              aria-label="Requirements"
            />
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#5f8a00]" />
            <p className="eyebrow">Discovery</p>
          </div>
          <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Career &amp; skill tags</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Tags help Smart Vision match your course with learners and career paths. Press Enter or comma to add a tag.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <TagInput
              label="Career tags"
              hint="Roles or paths, e.g. Frontend Developer, Freelancer"
              tags={value.careerTags}
              onChange={(careerTags) => onChange({ careerTags })}
              placeholder="e.g. Web Developer"
              max={20}
            />
            <TagInput
              label="Skill tags"
              hint="Tools and skills, e.g. React, JavaScript, CSS"
              tags={value.skillTags}
              onChange={(skillTags) => onChange({ skillTags })}
              placeholder="e.g. React"
              max={30}
            />
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="card p-5">
          <p className="eyebrow">Category &amp; level</p>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="builder-category" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Category
              </label>
              <select
                id="builder-category"
                value={value.category}
                onChange={(e) => onChange({ category: e.target.value })}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="builder-difficulty" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Difficulty
              </label>
              <select
                id="builder-difficulty"
                value={value.difficulty}
                onChange={(e) => onChange({ difficulty: e.target.value })}
                className="input"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="builder-language" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Language
              </label>
              <select
                id="builder-language"
                value={value.language}
                onChange={(e) => onChange({ language: e.target.value })}
                className="input"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <p className="eyebrow">Pricing</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="builder-price" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Price (PKR)
              </label>
              <input
                id="builder-price"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={value.price}
                onChange={(e) => onChange({ price: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="builder-original-price" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Original <span className="font-semibold text-muted normal-case">(optional)</span>
              </label>
              <input
                id="builder-original-price"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={value.originalPrice}
                onChange={(e) => onChange({ originalPrice: e.target.value })}
                placeholder="For strike-through"
                className="input"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold">
              {priceNumber === 0 ? "Free course" : formatPKR(priceNumber)}
              {discountPercent > 0 && (
                <span className="ml-2 text-xs font-bold text-muted line-through">{formatPKR(originalNumber ?? 0)}</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              {discountPercent > 0 && (
                <span className="rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-extrabold text-[#5f8a00]">
                  {discountPercent}% off
                </span>
              )}
              {priceNumber !== 0 && (
                <button
                  type="button"
                  onClick={() => onChange({ price: "0", originalPrice: "" })}
                  className="text-[10px] font-extrabold text-muted underline decoration-line decoration-2 underline-offset-2 hover:text-ink"
                >
                  Make free
                </button>
              )}
            </div>
          </div>
          {priceNumber > 0 && priceNumber < 100 && (
            <p className="mt-3 rounded-xl border border-amber/35 bg-amber/12 px-3 py-2 text-[11px] leading-relaxed font-semibold text-[#6b5200]">
              Paid courses must cost at least Rs 100 to be submitted for review.
            </p>
          )}
          <p className="mt-3 text-[10px] leading-relaxed text-muted">
            You keep 80% of every sale. Platform fee is 20%. Enter 0 to publish as a free course.
          </p>
        </div>

        <div className="card p-5">
          <p className="eyebrow">Media</p>
          <div className="mt-4 space-y-4">
            <div>
              <span className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">Cover image</span>
              <div className="relative overflow-hidden rounded-2xl border border-line bg-paper2">
                <CourseArt
                  category={value.category}
                  title={value.title.trim() || "Course preview"}
                  thumbnail={value.thumbnail}
                  className="aspect-video w-full"
                  titleClassName="line-clamp-2"
                />
                {value.thumbnail && (
                  <button
                    type="button"
                    onClick={() => onChange({ thumbnail: null })}
                    className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-extrabold text-white backdrop-blur transition-colors hover:bg-black/80"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <label htmlFor="builder-thumb-file" className="btn btn-outline btn-sm cursor-pointer">
                  <Upload className="h-3.5 w-3.5" /> Upload image
                </label>
                <input
                  id="builder-thumb-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={(e) => {
                    handleThumbFile(e.target.files?.[0]);
                    e.currentTarget.value = "";
                  }}
                />
                <span className="text-[10px] font-semibold text-muted">PNG, JPG, WebP · up to 1.5 MB</span>
              </div>
              {thumbError && <p className="mt-2 text-[11px] font-semibold text-coral">{thumbError}</p>}
              <input
                value={thumbIsUpload ? "" : (value.thumbnail ?? "")}
                onChange={(e) => onChange({ thumbnail: e.target.value.trim() || null })}
                placeholder={thumbIsUpload ? "Uploaded image in use — paste a URL to replace" : "Or paste an image URL (https://…)"}
                className="input mt-2.5 h-10"
                aria-label="Thumbnail image URL"
              />
            </div>

            <div>
              <label htmlFor="builder-promo-video" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Promo video URL <span className="font-semibold text-muted normal-case">(optional)</span>
              </label>
              <input
                id="builder-promo-video"
                value={value.promoVideoUrl}
                onChange={(e) => onChange({ promoVideoUrl: e.target.value })}
                placeholder="https://…/promo.mp4"
                className="input h-10"
              />
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                Short horizontal trailer shown on the course page.
              </p>
            </div>

            <div>
              <label htmlFor="builder-promo-reel" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                Promo reel URL <span className="font-semibold text-muted normal-case">(optional)</span>
              </label>
              <input
                id="builder-promo-reel"
                value={value.promoReelUrl}
                onChange={(e) => onChange({ promoReelUrl: e.target.value })}
                placeholder="https://…/reel.mp4"
                className="input h-10"
              />
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                A vertical video (MP4) to feature this course on the Reels page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
