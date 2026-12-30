import type { Metadata } from "next";
import Link from "next/link";
import { SearchX, Sparkles } from "lucide-react";
import { listCourses, type CourseFilters } from "@/lib/data";
import { CATEGORIES, getCareerPath } from "@/lib/constants";
import { CatalogControls } from "@/components/catalog-controls";
import { CourseCard } from "@/components/course-card";

export const metadata: Metadata = {
  title: "Explore courses",
  description: "Find career-focused courses by skill, level, language, price, rating and Smart Vision career path.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const category = one(sp.category) ?? "";
  const career = one(sp.career) ?? "";
  const difficulty = one(sp.difficulty) ?? "";
  const language = one(sp.language) ?? "";
  const priceRaw = one(sp.price) ?? "";
  const ratingRaw = one(sp.rating) ?? "";
  const sortRaw = one(sp.sort) ?? "";
  const q = one(sp.q) ?? "";

  const filters: CourseFilters = {
    status: "published",
    category: CATEGORIES.some((c) => c.slug === category) ? category : "",
    career,
    difficulty,
    language,
    price: priceRaw === "free" || priceRaw === "paid" ? priceRaw : "",
    minRating: Number(ratingRaw) || 0,
    search: q,
    sort: (["popular", "newest", "rating", "price-low", "price-high"].includes(sortRaw) ? sortRaw : "popular") as CourseFilters["sort"],
  };

  const courses = listCourses(filters);
  const careerName = career ? getCareerPath(career)?.name : null;
  const all = listCourses({ status: "published" });

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[340px] bg-gradient-to-b from-brand/15 to-transparent" />
      <div className="container-page pt-10 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">
              <Sparkles className="h-3.5 w-3.5" /> {all.length} live courses · updated weekly
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {careerName ? (
                <>
                  Courses for <span className="text-gradient-brand">{careerName}</span>
                </>
              ) : (
                "Find your next skill."
              )}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
              Short, practical courses with reels, quizzes and verified certificates. Filter by career path,
              level, language or budget.
            </p>
          </div>
        </div>
      </div>

      <div className="container-page">
        <div className="card sticky top-[72px] z-30 p-4 shadow-sm sm:p-5">
          <CatalogControls />
        </div>

        <div className="mt-7 mb-5 flex items-center justify-between gap-4">
          <p className="text-sm font-bold">
            {courses.length} {courses.length === 1 ? "course" : "courses"} found
            {careerName && <span className="font-semibold text-muted"> for {careerName}</span>}
            {q && <span className="font-semibold text-muted"> matching “{q}”</span>}
          </p>
        </div>

        {courses.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-paper2">
              <SearchX className="h-7 w-7 text-muted" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold">No courses match those filters.</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Try removing a filter, searching for a broader skill like “React” or “Python”, or explore all
              courses.
            </p>
            <Link href="/courses" className="btn btn-primary mt-6">
              Clear all filters
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        <div className="mt-14 rounded-[2rem] border bg-paper2/60 p-6 sm:p-8">
          <p className="eyebrow mb-2">Browse by category</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/courses?category=${c.slug}`}
                className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-xs font-bold transition-colors hover:border-ink"
              >
                <span>{c.emoji}</span> {c.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
