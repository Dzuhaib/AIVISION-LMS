"use client";

import Link from "next/link";
import { BadgeCheck, Play } from "lucide-react";
import type { CourseCardData } from "@/lib/types";
import { getCategory } from "@/lib/constants";

export function ReelTeaser({ course, priority = false }: { course: CourseCardData; priority?: boolean }) {
  const cat = getCategory(course.category);
  const [c1, c2, c3] = cat.colors;
  return (
    <Link
      href={`/reels?course=${course.slug}`}
      className="group relative block aspect-[9/13] overflow-hidden rounded-[1.6rem] bg-black text-white shadow-lg"
      style={{ background: `linear-gradient(160deg, ${c1}, ${c3})` }}
      aria-label={`Watch reel preview of ${course.title}`}
    >
      {course.promoReelUrl ? (
        <video
          src={course.promoReelUrl}
          muted
          loop
          autoPlay={priority}
          playsInline
          preload={priority ? "auto" : "metadata"}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
          onMouseEnter={(e) => {
            void e.currentTarget.play().catch(() => {});
          }}
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/25" />
      <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold tracking-wide uppercase backdrop-blur-md">
        <Play className="h-3 w-3 fill-current" /> Reel
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
          <Play className="h-5 w-5 fill-current" />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-white/70 uppercase">{cat.name}</p>
        <p className="mt-1.5 font-display text-[19px] leading-[1.05] font-bold text-balance">{course.title}</p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
          <span>{course.instructorName}</span>
          {course.instructorVerified && <BadgeCheck className="h-3.5 w-3.5 text-sky" />}
        </div>
      </div>
    </Link>
  );
}
