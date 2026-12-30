import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getCertificateByUserAndCourse,
  getCourseDetail,
  getEnrollment,
  getNotes,
  getProgressMap,
  getQuestions,
} from "@/lib/data";
import { CoursePlayer } from "@/components/course-player";
import type { QuizData } from "@/components/quiz-player";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseDetail(slug, "slug");
  return {
    title: course ? `Learn · ${course.title}` : "Course player",
    description: course?.subtitle,
  };
}

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lecture?: string; tab?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/learn/${slug}`);
  const course = getCourseDetail(slug, "slug");
  if (!course) notFound();

  const enrollment = getEnrollment(user.id, course.id);
  if (!enrollment) redirect(`/courses/${course.slug}`);

  const lectures = course.sections.flatMap((s) => s.lectures);
  const firstLecture = lectures[0];
  if (!firstLecture) {
    return (
      <section className="container-x py-16">
        <Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to course
        </Link>
        <div className="card mt-4 p-8 text-center">
          <p className="eyebrow">Course player</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{course.title}</h1>
          <p className="mt-2 text-sm text-muted">
            This course doesn&apos;t have any lessons yet. Your instructor is still building it — check back soon.
          </p>
          <Link href="/dashboard" className="btn btn-primary mt-5">
            Back to my learning
          </Link>
        </div>
      </section>
    );
  }

  const requestedLecture = sp.lecture && lectures.some((l) => l.id === sp.lecture) ? sp.lecture : null;
  const lastLecture =
    enrollment.lastLectureId && lectures.some((l) => l.id === enrollment.lastLectureId)
      ? enrollment.lastLectureId
      : null;
  const initialLectureId = requestedLecture ?? lastLecture ?? firstLecture.id;

  const tabParam = sp.tab ?? "";
  const initialTab: "overview" | "notes" | "qa" =
    tabParam === "notes" ? "notes" : tabParam === "qa" ? "qa" : "overview";

  const progressMap = getProgressMap(user.id, course.id);
  const initialProgress = lectures
    .filter((l) => progressMap.has(l.id))
    .map((l) => {
      const p = progressMap.get(l.id)!;
      return { lectureId: l.id, completed: p.completed, positionSeconds: p.positionSeconds };
    });

  const notes = getNotes(user.id, course.id);
  const questions = getQuestions(course.id);
  const certificate = getCertificateByUserAndCourse(user.id, course.id);

  const passedQuizIds = (
    getDb()
      .prepare("SELECT DISTINCT quiz_id FROM quiz_attempts WHERE user_id = ? AND course_id = ? AND passed = 1")
      .all(user.id, course.id) as { quiz_id: string }[]
  ).map((r) => r.quiz_id);

  // Strip correct answers and explanations before sending quizzes to the browser.
  const quizzes: QuizData[] = course.quizzes.map((q) => ({
    id: q.id,
    title: q.title,
    passScore: q.passScore,
    questions: q.questions.map((qq) => ({ id: qq.id, question: qq.question, options: qq.options })),
  }));

  const canAnswer = user.role === "admin" || user.id === course.instructorId;

  return (
    <CoursePlayer
      course={{
        id: course.id,
        slug: course.slug,
        title: course.title,
        category: course.category,
        description: course.description,
        whatYouWillLearn: course.whatYouWillLearn,
        instructorName: course.instructorName,
        instructorVerified: course.instructorVerified,
      }}
      sections={course.sections}
      quizzes={quizzes}
      initialPassedQuizIds={passedQuizIds}
      initialCertificate={certificate?.code ?? null}
      initialLectureId={initialLectureId}
      initialTab={initialTab}
      initialProgress={initialProgress}
      initialNotes={notes}
      initialQuestions={questions}
      canAnswer={canAnswer}
      userName={user.name}
    />
  );
}
