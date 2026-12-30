import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getEnrollment, notify, touchStreakAndXp } from "@/lib/data";
import { maybeIssueCertificate } from "@/lib/certificates";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  answers: z.array(z.coerce.number().int()).min(1, "Answer at least one question."),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const quiz = db
      .prepare(
        `SELECT q.id, q.course_id, q.pass_score, q.title, c.title AS course_title, c.slug AS course_slug, c.instructor_id
         FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = ?`
      )
      .get(id) as
      | {
          id: string;
          course_id: string;
          pass_score: number;
          title: string;
          course_title: string;
          course_slug: string;
          instructor_id: string;
        }
      | undefined;
    if (!quiz) throw new ApiError("Quiz not found.", 404);
    if (!getEnrollment(user.id, quiz.course_id)) throw new ApiError("Enroll in this course to take the quiz.", 403);

    const questions = db
      .prepare("SELECT id, correct_index, explanation, options FROM quiz_questions WHERE quiz_id = ? ORDER BY position ASC")
      .all(quiz.id) as { id: string; correct_index: number; explanation: string; options: string }[];
    if (questions.length === 0) throw new ApiError("This quiz has no questions yet.", 400);

    const answers = questions.map((_, i) => (typeof data.answers[i] === "number" ? data.answers[i] : -1));
    const correctIndexes = questions.map((q) => q.correct_index);
    const correctCount = questions.reduce((sum, q, i) => sum + (answers[i] === q.correct_index ? 1 : 0), 0);
    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= quiz.pass_score;
    const hadPassed = Boolean(
      db
        .prepare("SELECT 1 FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1 LIMIT 1")
        .get(user.id, quiz.id)
    );

    const attemptId = newId("att");
    const now = nowIso();
    db.prepare(
      `INSERT INTO quiz_attempts (id, user_id, quiz_id, course_id, score, passed, answers, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(attemptId, user.id, quiz.id, quiz.course_id, score, passed ? 1 : 0, JSON.stringify(answers), now);

    let certificate = null as { id: string; code: string } | null;
    let certificateEarned = false;
    if (passed) {
      if (!hadPassed) {
        touchStreakAndXp(user.id, 50);
        notify(quiz.instructor_id, {
          title: "A student passed your quiz",
          body: `${user.name} scored ${score}% on ${quiz.course_title}.`,
          link: "/instructor",
          icon: "award",
        });
      }
      const certBefore = db
        .prepare("SELECT id FROM certificates WHERE user_id = ? AND course_id = ?")
        .get(user.id, quiz.course_id);
      const cert = maybeIssueCertificate(user.id, quiz.course_id);
      certificate = cert ? { id: cert.id, code: cert.code } : null;
      certificateEarned = !certBefore && Boolean(cert);
    }

    return NextResponse.json({
      ok: true,
      attemptId,
      score,
      passed,
      passScore: quiz.pass_score,
      correctCount,
      totalQuestions: questions.length,
      correctIndexes,
      yourAnswers: answers,
      explanations: questions.map((q) => q.explanation),
      certificate,
      certificateEarned,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
