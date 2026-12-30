"use client";

import { useEffect, useState } from "react";
import { Play, X } from "lucide-react";
import { CourseArt } from "./course-art";

export function TrailerModal({
  category,
  title,
  thumbnail,
  videoUrl,
}: {
  category: string;
  title: string;
  thumbnail?: string | null;
  videoUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => videoUrl && setOpen(true)}
        className="group relative block w-full overflow-hidden text-left"
        aria-label={videoUrl ? `Watch trailer for ${title}` : title}
        disabled={!videoUrl}
      >
        <CourseArt
          category={category}
          title={title}
          thumbnail={thumbnail}
          className="aspect-[16/9] w-full"
          titleClassName="text-xl pr-8"
        />
        {videoUrl && (
          <>
            <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/30" />
            <span className="absolute inset-0 z-20 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0c120e] shadow-2xl transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
            </span>
            <span className="absolute top-3 right-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white uppercase backdrop-blur">
              Watch trailer
            </span>
          </>
        )}
      </button>

      {open && videoUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} trailer`}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black"
              aria-label="Close trailer"
            >
              <X className="h-4 w-4" />
            </button>
            <video src={videoUrl} controls autoPlay playsInline className="aspect-video w-full bg-black" />
            <div className="flex items-center justify-between gap-4 bg-[#0c120e] px-4 py-3 text-white">
              <p className="truncate text-sm font-bold">{title}</p>
              <span className="shrink-0 text-xs font-semibold text-white/60">Free preview</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
