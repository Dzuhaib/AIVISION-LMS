import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getEnrollment, notify } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  courseId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Choose a star rating.").max(5, "Rating must be between 1 and 5."),
  comment: z.string().trim().min(10, "Tell other students a bit more (at least 10 characters).").max(1500, "Review is too long."),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const course = db
      .prepare("SELECT id, title, instructor_id FROM courses WHERE id = ? AND status = 'published'")
      .get(data.courseId) as { id: string; title: string; instructor_id: string } | undefined;
    if (!course) throw new ApiError("Course not found.", 404);
    const enrollment = getEnrollment(user.id, course.id);
    if (!enrollment) throw new ApiError("Only enrolled students can review this course.", 403);

    const existing = db
      .prepare("SELECT id FROM reviews WHERE user_id = ? AND course_id = ?")
      .get(user.id, course.id) as { id: string } | undefined;
    const now = nowIso();
    let reviewId: string;

    if (existing) {
      reviewId = existing.id;
      db.prepare(
        `UPDATE reviews SET rating = ?, comment = ?, hidden = 0, flagged = 0, flag_reason = NULL, updated_at = ? WHERE id = ?`
      ).run(data.rating, data.comment, now, reviewId);
    } else {
      reviewId = newId("rev");
      db.prepare(
        `INSERT INTO reviews (id, user_id, course_id, rating, comment, helpful_count, flagged, hidden, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, 0, 0, ?, ?)`
      ).run(reviewId, user.id, course.id, data.rating, data.comment, now, now);
      notify(course.instructor_id, {
        title: `New ${data.rating}-star review`,
        body: `${user.name} reviewed ${course.title}.`,
        link: "/instructor",
        icon: "message",
      });
    }

    return NextResponse.json({ ok: true, reviewId });
  } catch (error) {
    return handleApiError(error);
  }
}
