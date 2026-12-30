import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getEnrollment } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  lectureId: z.string().min(1),
  timestampSeconds: z.coerce.number().min(0).max(60 * 60 * 12),
  content: z.string().trim().min(1, "Write a note first.").max(1200, "Note is too long."),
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
    if (!getEnrollment(user.id, lecture.course_id)) throw new ApiError("Enroll to take notes.", 403);
    const id = newId("note");
    const now = nowIso();
    db.prepare(
      `INSERT INTO notes (id, user_id, course_id, lecture_id, timestamp_seconds, content, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, user.id, lecture.course_id, lecture.id, Math.round(data.timestampSeconds), data.content, now);
    return NextResponse.json({
      ok: true,
      note: {
        id,
        userId: user.id,
        courseId: lecture.course_id,
        lectureId: lecture.id,
        timestampSeconds: Math.round(data.timestampSeconds),
        content: data.content,
        createdAt: now,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
