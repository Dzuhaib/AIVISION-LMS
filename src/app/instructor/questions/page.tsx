import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getQuestions, listCourses } from "@/lib/data";
import { InstructorQuestions, type InstructorQuestion } from "@/components/instructor-questions";

export const metadata: Metadata = {
  title: "Student questions",
  description: "Answer questions from learners in your courses.",
};

export default async function InstructorQuestionsPage() {
  const user = await requireRole("instructor", "/instructor/questions");
  const courses = listCourses({ instructorId: user.id });

  const items: InstructorQuestion[] = courses
    .flatMap((course) =>
      getQuestions(course.id).map((question) => ({
        ...question,
        courseTitle: course.title,
        courseSlug: course.slug,
      }))
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const unanswered = items.filter((q) => q.answers.length === 0).length;

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Discussions</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              Student questions
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Answering questions quickly builds trust and helps learners finish. Students get notified as soon as you
              post a reply.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-xs font-extrabold">
              {items.length} total
            </span>
            <span
              className={
                unanswered > 0
                  ? "inline-flex items-center gap-2 rounded-full bg-coral/15 px-3.5 py-2 text-xs font-extrabold text-coral"
                  : "inline-flex items-center gap-2 rounded-full bg-brand/20 px-3.5 py-2 text-xs font-extrabold text-[#5f8a00]"
              }
            >
              {unanswered > 0 ? `${unanswered} need${unanswered === 1 ? "s" : ""} reply` : "All caught up"}
            </span>
          </div>
        </div>

        <InstructorQuestions initialItems={items} />
      </div>
    </section>
  );
}
