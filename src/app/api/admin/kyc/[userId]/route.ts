import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().trim().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    await requireApiUser("admin");
    const { userId } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const profile = db
      .prepare(
        `SELECT ip.*, u.name, u.email FROM instructor_profiles ip JOIN users u ON u.id = ip.user_id WHERE ip.user_id = ?`
      )
      .get(userId) as Record<string, any> | undefined;
    if (!profile) throw new ApiError("Instructor application not found.", 404);
    const now = nowIso();

    if (data.action === "approve") {
      db.prepare(
        "UPDATE instructor_profiles SET status = 'verified', verified_at = ?, rejection_reason = NULL WHERE user_id = ?"
      ).run(now, userId);
      notify(userId, {
        title: "You're a Verified Instructor! 🎉",
        body: "Your KYC was approved. Your profile and published courses now show the Verified badge, and you can submit new courses.",
        link: "/instructor/courses",
        icon: "shield",
      });
      return NextResponse.json({ ok: true, status: "verified" });
    }

    const reason = data.reason?.trim();
    if (!reason || reason.length < 3) throw new ApiError("Add a short reason so the instructor can fix their application.", 400);
    db.prepare(
      "UPDATE instructor_profiles SET status = 'rejected', verified_at = NULL, rejection_reason = ? WHERE user_id = ?"
    ).run(reason, userId);
    notify(userId, {
      title: "KYC verification needs changes",
      body: `Your instructor application was not approved: ${reason}`,
      link: "/instructor/onboarding",
      icon: "shield",
    });
    return NextResponse.json({ ok: true, status: "rejected" });
  } catch (error) {
    return handleApiError(error);
  }
}
