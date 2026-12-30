import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getEnrolledCourses, listCourses } from "@/lib/data";
import { ReelsViewer } from "@/components/reels-viewer";

export const metadata: Metadata = {
  title: "Reels — Learn in 30 seconds",
  description: "Swipe through bite-sized previews from Pakistan's best creators and find your next skill.",
};

export default async function ReelsPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const sp = await searchParams;
  const user = await getSessionUser();
  const db = getDb();
  const reelRows = db
    .prepare(
      "SELECT id FROM courses WHERE status = 'published' AND promo_reel_url IS NOT NULL AND promo_reel_url != '' ORDER BY featured DESC, (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = courses.id) DESC, created_at DESC"
    )
    .all() as { id: string }[];
  const reelIds = new Set(reelRows.map((r) => String(r.id)));
  const courses = listCourses({ status: "published" }).filter((c) => reelIds.has(c.id));
  const enrolledCourseIds = user ? getEnrolledCourses(user.id).map((c) => c.id) : [];

  return (
    <section className="min-h-[calc(100dvh-4rem)] bg-[#070a08] pt-6 pb-28 text-white sm:pt-8 md:pb-12">
      <div className="container-x">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.18em] text-brand uppercase">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[#0c120e]">
                <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
              </span>
              Smart Vision Reels
            </p>
            <h1 className="mt-2 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
              Learn in 30 seconds.
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/55">
              Swipe through bite-sized previews from Pakistan&apos;s best creators — then enroll in the full course.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Browse all courses <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-white/15 p-10 text-center">
            <p className="font-display text-xl font-bold">No reels yet</p>
            <p className="mt-1 text-sm text-white/55">Check back soon — new course previews drop every week.</p>
            <Link href="/courses" className="btn btn-primary mt-5">
              Browse courses
            </Link>
          </div>
        ) : (
          <ReelsViewer courses={courses} enrolledCourseIds={enrolledCourseIds} initialSlug={sp.course} />
        )}
      </div>
    </section>
  );
}
