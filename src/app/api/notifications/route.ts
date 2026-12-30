import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getNotifications } from "@/lib/data";
import { handleApiError, parseJson, requireApiUser } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireApiUser();
    const db = getDb();
    const notifications = getNotifications(user.id, 30);
    const unread = (db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read = 0").get(user.id) as { count: number }).count;
    return NextResponse.json({ notifications, unread });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireApiUser();
    const body = await parseJson(req);
    const db = getDb();
    if (body.action === "read_all") {
      db.prepare("UPDATE notifications SET read = 1 WHERE user_id = ?").run(user.id);
    } else if (typeof body.id === "string") {
      db.prepare("UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?").run(body.id, user.id);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
