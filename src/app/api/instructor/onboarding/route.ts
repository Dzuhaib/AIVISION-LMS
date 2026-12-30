import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { mapProfile } from "@/lib/data";
import { handleApiError, nowIso, parseJson, requireApiUser } from "@/lib/http";
import { newId } from "@/lib/http";

const schema = z.object({
  headline: z.string().trim().min(3, "Add a short professional headline.").max(120),
  expertise: z.string().trim().min(2, "List your areas of expertise.").max(160),
  bio: z.string().trim().min(20, "Tell students about yourself (at least 20 characters).").max(1500),
  cnicUrl: z.string().trim().min(1, "Upload your CNIC / ID document.").max(4_000_000),
  degreeUrl: z.string().trim().max(4_000_000).optional().nullable(),
  portfolioUrl: z.string().trim().max(500).optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser("instructor");
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const existing = db.prepare("SELECT * FROM instructor_profiles WHERE user_id = ?").get(user.id) as
      | Record<string, any>
      | undefined;
    const now = nowIso();
    const keepVerified = existing?.status === "verified";

    if (existing) {
      db.prepare(
        `UPDATE instructor_profiles SET
           status = ?, headline = ?, expertise = ?, bio = ?,
           cnic_url = ?, degree_url = ?, portfolio_url = ?,
           rejection_reason = NULL,
           submitted_at = CASE WHEN ? = 'verified' THEN submitted_at ELSE ? END,
           verified_at = CASE WHEN ? = 'verified' THEN verified_at ELSE NULL END
         WHERE user_id = ?`
      ).run(
        keepVerified ? "verified" : "pending",
        data.headline,
        data.expertise,
        data.bio,
        data.cnicUrl,
        data.degreeUrl ?? null,
        data.portfolioUrl ?? existing.portfolio_url ?? null,
        keepVerified ? "verified" : "pending",
        now,
        keepVerified ? "verified" : "pending",
        user.id
      );
    } else {
      db.prepare(
        `INSERT INTO instructor_profiles (user_id, status, headline, expertise, bio, cnic_url, degree_url, portfolio_url, submitted_at)
         VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?)`
      ).run(user.id, data.headline, data.expertise, data.bio, data.cnicUrl, data.degreeUrl ?? null, data.portfolioUrl ?? null, now);
    }

    db.prepare("UPDATE users SET headline = ?, bio = ? WHERE id = ?").run(data.headline, data.bio, user.id);

    if (!keepVerified) {
      const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: string }[];
      for (const admin of admins) {
        db.prepare(
          `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
           VALUES (?, ?, 'New KYC application', ?, '/admin/kyc', 'shield', 0, ?)`
        ).run(newId("ntf"), admin.id, `${user.name} submitted KYC documents for verification.`, now);
      }
    }

    const row = db.prepare("SELECT * FROM instructor_profiles WHERE user_id = ?").get(user.id) as Record<string, any>;
    return NextResponse.json({ ok: true, profile: mapProfile(row) });
  } catch (error) {
    return handleApiError(error);
  }
}
