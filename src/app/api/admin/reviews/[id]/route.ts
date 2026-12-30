import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  action: z.enum(["hide", "unhide", "clear_flag", "delete"]),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireApiUser("admin");
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const review = db
      .prepare(
        `SELECT r.id, r.user_id, r.comment, c.title AS course_title, c.slug AS course_slug
         FROM reviews r JOIN courses c ON c.id = r.course_id WHERE r.id = ?`
      )
      .get(id) as { id: string; user_id: string; comment: string; course_title: string; course_slug: string } | undefined;
    if (!review) throw new ApiError("Review not found.", 404);

    if (data.action === "hide") {
      db.prepare("UPDATE reviews SET hidden = 1, updated_at = ? WHERE id = ?").run(new Date().toISOString(), id);
      return NextResponse.json({ ok: true, hidden: true });
    }
    if (data.action === "unhide") {
      db.prepare("UPDATE reviews SET hidden = 0, flagged = 0, flag_reason = NULL, updated_at = ? WHERE id = ?").run(
        new Date().toISOString(),
        id
      );
      return NextResponse.json({ ok: true, hidden: false });
    }
    if (data.action === "clear_flag") {
      db.prepare("UPDATE reviews SET flagged = 0, flag_reason = NULL, updated_at = ? WHERE id = ?").run(
        new Date().toISOString(),
        id
      );
      return NextResponse.json({ ok: true, flagged: false });
    }

    db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
    notify(review.user_id, {
      title: "Your review was removed",
      body: `Your review on ${review.course_title} was removed by moderation for violating community guidelines.`,
      link: `/courses/${review.course_slug}`,
      icon: "flag",
    });
    return NextResponse.json({ ok: true, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
