import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ApiError, handleApiError, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({ reason: z.string().trim().max(200).optional() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireApiUser();
    const { id } = await params;
    const body = await parseJson(req).catch(() => ({}));
    const data = schema.parse(body);
    const db = getDb();
    const review = db.prepare("SELECT id FROM reviews WHERE id = ?").get(id);
    if (!review) throw new ApiError("Review not found.", 404);
    db.prepare("UPDATE reviews SET flagged = 1, flag_reason = ? WHERE id = ?").run(
      data.reason?.trim() || "Flagged by a learner",
      id
    );
    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: string }[];
    for (const admin of admins) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
         VALUES (?, ?, 'Review flagged by community', 'A learner flagged a review for moderation.', '/admin/reviews', 'flag', 0, ?)`
      ).run(`ntf_${crypto.randomUUID().slice(0, 12)}`, admin.id, new Date().toISOString());
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
