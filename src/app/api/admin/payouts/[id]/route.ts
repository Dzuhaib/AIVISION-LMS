import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  action: z.enum(["processing", "paid", "reject"]),
  note: z.string().trim().max(400).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireApiUser("admin");
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const payout = db.prepare("SELECT * FROM payouts WHERE id = ?").get(id) as Record<string, any> | undefined;
    if (!payout) throw new ApiError("Payout request not found.", 404);
    const now = nowIso();
    const status = data.action === "reject" ? "rejected" : data.action;
    const processedAt = data.action === "processing" ? null : now;
    db.prepare("UPDATE payouts SET status = ?, processed_at = COALESCE(?, processed_at), note = ? WHERE id = ?").run(
      status,
      processedAt,
      data.note?.trim() || payout.note || null,
      id
    );

    const messages: Record<string, { title: string; body: string }> = {
      processing: {
        title: "Payout is being processed",
        body: `Your payout of Rs ${Number(payout.amount).toLocaleString("en-PK")} via ${payout.method} is now being processed.`,
      },
      paid: {
        title: "Payout sent! 💸",
        body: `Your payout of Rs ${Number(payout.amount).toLocaleString("en-PK")} via ${payout.method} has been marked as paid.`,
      },
      rejected: {
        title: "Payout request needs attention",
        body: `Your payout request of Rs ${Number(payout.amount).toLocaleString("en-PK")} was rejected${data.note ? `: ${data.note}` : "."}`,
      },
    };
    notify(payout.instructor_id, {
      ...messages[status],
      link: "/instructor/payouts",
      icon: "wallet",
    });

    return NextResponse.json({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
