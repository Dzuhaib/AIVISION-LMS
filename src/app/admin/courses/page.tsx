import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAdminCourses } from "@/lib/data";
import { AdminCoursesBoard } from "@/components/admin-courses-board";

export const metadata: Metadata = {
  title: "Course moderation",
  description: "Approve, feature, and moderate marketplace courses.",
};

export default async function AdminCoursesPage() {
  await requireRole("admin", "/admin/courses");
  const courses = getAdminCourses();

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Catalog</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              Courses
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Review new submissions, request changes, feature standout courses, or unpublish anything that breaks
              marketplace guidelines.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-extrabold text-muted">
              <span className="text-ink">{courses.length}</span> total
            </span>
            <span className="rounded-full border border-amber/40 bg-amber/15 px-3 py-1.5 text-[11px] font-extrabold text-[#8a6a00]">
              <span className="text-ink">{courses.filter((c) => c.status === "pending").length}</span> needs review
            </span>
            <span className="rounded-full border border-brand/40 bg-brand/15 px-3 py-1.5 text-[11px] font-extrabold text-[#5f8a00]">
              <span className="text-ink">{courses.filter((c) => c.status === "published").length}</span> published
            </span>
          </div>
        </div>

        <AdminCoursesBoard initialCourses={courses} />
      </div>
    </section>
  );
}
