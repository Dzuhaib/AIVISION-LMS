import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Clock3, PlayCircle, Users } from "lucide-react";
import type { CourseCardData } from "@/lib/types";
import { formatDuration, formatPKR } from "@/lib/constants";
import { CourseArt } from "./course-art";
import { RatingStars } from "./rating-stars";

export function CourseCard({
  course,
  className = "",
  showDescription = true,
}: {
  course: CourseCardData;
  className?: string;
  showDescription?: boolean;
}) {
  const discount =
    course.originalPrice && course.originalPrice > course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;

  return (
    <Link
      href={`/courses/${course.slug}`}
      className={`card card-hover group flex flex-col overflow-hidden ${className}`}
    >
      <div className="relative">
        <CourseArt
          category={course.category}
          title={course.title}
          thumbnail={course.thumbnail}
          className="aspect-[16/10] w-full"
          titleClassName="text-[21px] sm:text-[23px]"
        />
        {course.price === 0 ? (
          <span className="absolute top-3 right-3 z-20 rounded-full bg-[#0c120e] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#c8ff3d] uppercase shadow-lg">
            Free
          </span>
        ) : discount > 0 ? (
          <span className="absolute top-3 right-3 z-20 rounded-full bg-[#0c120e] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white uppercase shadow-lg">
            {discount}% off
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <span className="truncate">{course.instructorName}</span>
          {course.instructorVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky" />}
          <span className="ml-auto shrink-0 rounded-md bg-paper2 px-1.5 py-0.5 text-[10px] font-bold text-ink2">
            {course.difficulty}
          </span>
        </div>

        {showDescription && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{course.subtitle}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-muted">
          <span className="inline-flex items-center gap-1">
            <RatingStars rating={course.rating} size={12} />
            <span className="ml-0.5 font-bold text-ink">{course.rating > 0 ? course.rating.toFixed(1) : "New"}</span>
            {course.reviewCount > 0 && <span>({course.reviewCount})</span>}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {course.studentCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" /> {formatDuration(course.durationSeconds)}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t pt-3.5">
          <div className="flex items-baseline gap-2">
            {course.price === 0 ? (
              <span className="font-display text-xl font-bold text-ink">Free</span>
            ) : (
              <>
                <span className="font-display text-xl font-bold tracking-tight text-ink">
                  {formatPKR(course.price)}
                </span>
                {course.originalPrice && course.originalPrice > course.price && (
                  <span className="text-xs font-semibold text-muted line-through">
                    {formatPKR(course.originalPrice)}
                  </span>
                )}
              </>
            )}
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper2 text-ink transition-all group-hover:bg-brand group-hover:text-[#0c120e]">
            {course.promoReelUrl ? <PlayCircle className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
          </span>
        </div>
      </div>
    </Link>
  );
}
