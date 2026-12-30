"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock3,
  Pause,
  Play,
  Sparkles,
  Star,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CourseCardData } from "@/lib/types";
import { formatDuration, formatPKR, getCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { CourseArt } from "./course-art";

export function ReelsViewer({
  courses,
  enrolledCourseIds,
  initialSlug,
}: {
  courses: CourseCardData[];
  enrolledCourseIds: string[];
  initialSlug?: string;
}) {
  const initialIndex = Math.max(
    0,
    courses.findIndex((c) => c.slug === initialSlug)
  );
  const [index, setIndex] = useState(initialIndex);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef<number | null>(null);

  const current = courses[index];

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + courses.length) % courses.length);
    },
    [courses.length]
  );

  useEffect(() => {
    const video = videoRef.current;
    setPlaying(true);
    setProgress(0);
    if (video) {
      video.muted = true;
      setMuted(true);
      video.currentTime = 0;
      void video.play().catch(() => setPlaying(false));
    }
    if (current) {
      window.history.replaceState(null, "", `/reels?course=${current.slug}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        togglePlay();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go]);

  if (!current) return null;

  const enrolled = enrolledCourseIds.includes(current.id);
  const cat = getCategory(current.category);
  const discount =
    current.originalPrice && current.originalPrice > current.price
      ? Math.round(((current.originalPrice - current.price) / current.originalPrice) * 100)
      : 0;

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    const next = !muted;
    setMuted(next);
    if (video) video.muted = next;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
      {/* Phone-style player */}
      <div className="mx-auto w-full max-w-[400px]">
        <div
          className="relative h-[62vh] max-h-[660px] min-h-[440px] w-full overflow-hidden rounded-[2rem] bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10 lg:h-[calc(100dvh-9rem)] lg:max-h-[720px]"
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartY.current === null) return;
            const delta = touchStartY.current - (e.changedTouches[0]?.clientY ?? touchStartY.current);
            if (Math.abs(delta) > 55) go(delta > 0 ? 1 : -1);
            touchStartY.current = null;
          }}
        >
          {current.promoReelUrl ? (
            <video
              key={current.id}
              ref={videoRef}
              src={current.promoReelUrl}
              className="absolute inset-0 h-full w-full cursor-pointer object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onClick={togglePlay}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration && Number.isFinite(v.duration)) setProgress((v.currentTime / v.duration) * 100);
              }}
            />
          ) : (
            <CourseArt
              category={current.category}
              title={current.title}
              thumbnail={current.thumbnail}
              className="absolute inset-0 h-full w-full"
            />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/85" />

          {/* progress */}
          <div className="absolute inset-x-0 top-0 h-1 bg-white/15">
            <div className="h-full bg-brand transition-[width] duration-200" style={{ width: `${progress}%` }} />
          </div>

          {/* top bar */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.14em] text-white uppercase backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
              Reel {index + 1}/{courses.length}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/70"
              aria-label={muted ? "Unmute reel" : "Mute reel"}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>

          {/* paused overlay */}
          {!playing && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 z-10 flex items-center justify-center"
              aria-label="Play reel"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-transform hover:scale-105">
                <Play className="ml-1 h-8 w-8 fill-current" />
              </span>
            </button>
          )}

          {/* bottom caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white uppercase backdrop-blur">
              {cat.emoji} {cat.name}
            </span>
            <p className="mt-2.5 font-display text-2xl leading-[1.02] font-bold text-balance text-white">
              {current.title}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-white/80">
              <Avatar name={current.instructorName} color="#7c5cff" size="xs" />
              <span>{current.instructorName}</span>
              {current.instructorVerified && <BadgeCheck className="h-3.5 w-3.5 text-sky" />}
            </div>
          </div>

          {/* nav arrows */}
          <div className="absolute right-4 bottom-16 flex flex-col gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
              aria-label="Previous reel"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-[#0c120e] transition-transform hover:scale-105"
              aria-label="Next reel"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
          <p className="pointer-events-none absolute bottom-4 left-5 text-[10px] font-bold text-white/50">
            Swipe up or use ↑ ↓ keys
          </p>
        </div>
      </div>

      {/* Info panel */}
      <div className="flex flex-col rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 text-white sm:p-7 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase">
            {cat.emoji} {cat.name}
          </span>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-bold text-white/75">
            {current.difficulty}
          </span>
          {current.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-[11px] font-extrabold text-[#0c120e]">
              <Sparkles className="h-3 w-3" /> Bestseller
            </span>
          )}
        </div>

        <h2 className="mt-4 font-display text-3xl leading-[1] font-bold tracking-tight text-balance sm:text-4xl">
          {current.title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-white/65">{current.subtitle}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/70">
          <span className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-amber text-amber" />
            <span className="font-bold text-white">{current.rating > 0 ? current.rating.toFixed(1) : "New"}</span>(
            {current.reviewCount})
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> {current.studentCount} students
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" /> {formatDuration(current.durationSeconds)}
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> {current.lectureCount} lessons
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {current.skillTags.slice(0, 6).map((s) => (
            <span key={s} className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-bold text-white/75">
              {s.replace(/-/g, " ")}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            {current.price === 0 ? (
              <p className="font-display text-4xl font-bold text-brand">Free</p>
            ) : (
              <div className="flex items-end gap-2">
                <p className="font-display text-4xl font-bold">{formatPKR(current.price)}</p>
                {current.originalPrice && current.originalPrice > current.price && (
                  <span className="pb-1.5 text-sm font-semibold text-white/45 line-through">
                    {formatPKR(current.originalPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="mb-1.5 rounded-full bg-coral/20 px-2 py-0.5 text-[11px] font-extrabold text-coral">
                    {discount}% off
                  </span>
                )}
              </div>
            )}
            <p className="mt-1 text-[11px] font-semibold text-white/45">One-time payment · Lifetime access</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[220px]">
            {enrolled ? (
              <Link href={`/learn/${current.slug}`} className="btn btn-primary btn-lg w-full">
                Continue learning <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link href={`/checkout/${current.slug}`} className="btn btn-primary btn-lg w-full">
                {current.price === 0 ? "Enroll for free" : "Enroll now"} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href={`/courses/${current.slug}`}
              className="btn w-full border border-white/15 bg-transparent text-white hover:bg-white/10"
            >
              View full course
            </Link>
          </div>
        </div>

        {/* more reels */}
        {courses.length > 1 && (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="mb-3 text-[11px] font-extrabold tracking-[0.14em] text-white/50 uppercase">More reels</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {courses.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl border p-2 text-left transition-colors",
                    i === index ? "border-brand/60 bg-brand/10" : "border-white/10 hover:bg-white/5"
                  )}
                >
                  <span
                    className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl text-xl"
                    style={{
                      background: `linear-gradient(135deg, ${getCategory(c.category).colors.join(", ")})`,
                    }}
                  >
                    {getCategory(c.category).emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 block text-xs leading-snug font-bold text-white">{c.title}</span>
                    <span className="mt-0.5 block text-[10px] font-semibold text-white/45">
                      {c.durationSeconds ? formatDuration(c.durationSeconds) : cat.name}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
