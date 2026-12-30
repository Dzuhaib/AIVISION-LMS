import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({ content: z.string().trim().min(2, "Write a reply first.").max(1200, "Reply is too long.") });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const review = db
      .prepare(
        `SELECT r.id, r.user_id, r.course_id, c.instructor_id, c.title AS course_title, c.slug AS course_slug
         FROM reviews r JOIN courses c ON c.id = r.course_id WHERE r.id = ?`
      )
      .get(id) as
      | { id: string; user_id: string; course_id: string; instructor_id: string; course_title: string; course_slug: string }
      | undefined;
    if (!review) throw new ApiError("Review not found.", 404);
    if (user.role !== "admin" && user.id !== review.instructor_id) {
      throw new ApiError("Only the course instructor can reply to this review.", 403);
    }
    const replyId = newId("rr");
    const now = nowIso();
    db.prepare("INSERT INTO review_replies (id, review_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)").run(
      replyId,
      id,
      user.id,
      data.content,
      now
    );
    if (review.user_id !== user.id) {
      notify(review.user_id, {
        title: "The instructor replied to your review",
        body: `${user.name} responded on ${review.course_title}.`,
        link: `/courses/${review.course_slug}#reviews`,
        icon: "message",
      });
    }
    return NextResponse.json({
      ok: true,
      reply: {
        id: replyId,
        reviewId: id,
        userId: user.id,
        content: data.content,
        createdAt: now,
        userName: user.name,
        userRole: user.role,
        userAvatarColor: user.avatarColor,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
