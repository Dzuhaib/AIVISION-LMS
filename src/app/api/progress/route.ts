import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import {
  getCertificateByUserAndCourse,
  getEnrollment,
  getProgressMap,
  getSections,
  touchStreakAndXp,
} from "@/lib/data";
import { maybeIssueCertificate } from "@/lib/certificates";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  lectureId: z.string().min(1),
  completed: z.boolean().optional(),
  positionSeconds: z.number().min(0).max(60 * 60 * 12).optional(),
  lastLectureOnly: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const lecture = db
      .prepare("SELECT id, course_id FROM lectures WHERE id = ?")
      .get(data.lectureId) as { id: string; course_id: string } | undefined;
    if (!lecture) throw new ApiError("Lesson not found.", 404);
    const courseId = lecture.course_id;
    const enrollment = getEnrollment(user.id, courseId);
    if (!enrollment) throw new ApiError("Enroll in this course to track your progress.", 403);

    const existing = db
      .prepare("SELECT completed, position_seconds FROM lecture_progress WHERE user_id = ? AND lecture_id = ?")
      .get(user.id, lecture.id) as { completed: number; position_seconds: number } | undefined;
    const wasCompleted = Boolean(existing?.completed);
    const willComplete = data.completed === true ? true : wasCompleted;
    const position =
      typeof data.positionSeconds === "number"
        ? Math.round(data.positionSeconds)
        : (existing?.position_seconds ?? 0);
    const now = nowIso();

    db.prepare(
      `INSERT INTO lecture_progress (id, user_id, course_id, lecture_id, completed, position_seconds, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, lecture_id) DO UPDATE SET
         completed = excluded.completed,
         position_seconds = excluded.position_seconds,
         updated_at = excluded.updated_at`
    ).run(newId("prg"), user.id, courseId, lecture.id, willComplete ? 1 : 0, position, now);

    db.prepare("UPDATE enrollments SET last_lecture_id = ? WHERE user_id = ? AND course_id = ?").run(
      lecture.id,
      user.id,
      courseId
    );

    let xpGained = 0;
    if (willComplete && !wasCompleted) {
      xpGained = 20;
      touchStreakAndXp(user.id, 20);
    } else {
      touchStreakAndXp(user.id, 0);
    }

    const certBefore = getCertificateByUserAndCourse(user.id, courseId);
    const cert = maybeIssueCertificate(user.id, courseId);
    const certificateEarned = !certBefore && Boolean(cert);

    const sections = getSections(courseId);
    const lectures = sections.flatMap((s) => s.lectures);
    const progress = getProgressMap(user.id, courseId);
    const completed = lectures.filter((l) => progress.get(l.id)?.completed).length;
    const total = lectures.length;

    return NextResponse.json({
      ok: true,
      completed: willComplete,
      completedCount: completed,
      total,
      progressPercent: total === 0 ? 0 : Math.round((completed / total) * 100),
      xpGained,
      certificateEarned,
      certificate: cert ? { id: cert.id, code: cert.code } : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
