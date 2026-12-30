import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ApiError, handleApiError, requireApiUser } from "@/lib/http";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const db = getDb();
    const review = db.prepare("SELECT id, user_id, helpful_count, hidden FROM reviews WHERE id = ?").get(id) as
      | { id: string; user_id: string; helpful_count: number; hidden: number }
      | undefined;
    if (!review || review.hidden) throw new ApiError("Review not found.", 404);
    if (review.user_id === user.id) throw new ApiError("You can't mark your own review as helpful.", 400);

    const existing = db
      .prepare("SELECT 1 FROM review_helpful WHERE review_id = ? AND user_id = ?")
      .get(id, user.id);
    let helpfulByMe: boolean;
    if (existing) {
      db.prepare("DELETE FROM review_helpful WHERE review_id = ? AND user_id = ?").run(id, user.id);
      db.prepare("UPDATE reviews SET helpful_count = MAX(0, helpful_count - 1) WHERE id = ?").run(id);
      helpfulByMe = false;
    } else {
      db.prepare("INSERT INTO review_helpful (review_id, user_id) VALUES (?, ?)").run(id, user.id);
      db.prepare("UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?").run(id);
      helpfulByMe = true;
    }
    const row = db.prepare("SELECT helpful_count FROM reviews WHERE id = ?").get(id) as { helpful_count: number };
    return NextResponse.json({ ok: true, helpfulByMe, helpfulCount: row.helpful_count });
  } catch (error) {
    return handleApiError(error);
  }
}
