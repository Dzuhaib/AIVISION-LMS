import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getInstructorBalance } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  amount: z.coerce.number().int("Enter a whole number amount.").min(1000, "Minimum withdrawal is Rs 1,000."),
  method: z.enum(["JazzCash", "EasyPaisa", "Bank Transfer"]),
  accountDetails: z.string().trim().min(5, "Enter your account details.").max(300),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser("instructor");
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const kyc = db.prepare("SELECT status FROM instructor_profiles WHERE user_id = ?").get(user.id) as
      | { status: string }
      | undefined;
    if (kyc?.status !== "verified") throw new ApiError("Your KYC must be verified before requesting a payout.", 403);

    const balance = getInstructorBalance(user.id);
    if (data.amount > balance.available) {
      throw new ApiError(`Your available balance is Rs ${balance.available.toLocaleString("en-PK")}.`, 400);
    }
    const id = newId("pay");
    const now = nowIso();
    db.prepare(
      `INSERT INTO payouts (id, instructor_id, amount, method, account_details, status, requested_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`
    ).run(id, user.id, data.amount, data.method, data.accountDetails, now);

    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: string }[];
    for (const admin of admins) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
         VALUES (?, ?, 'New payout request', ?, '/admin/payouts', 'wallet', 0, ?)`
      ).run(newId("ntf"), admin.id, `${user.name} requested a payout of Rs ${data.amount.toLocaleString("en-PK")}.`, now);
    }

    return NextResponse.json({
      ok: true,
      payout: {
        id,
        instructorId: user.id,
        amount: data.amount,
        method: data.method,
        accountDetails: data.accountDetails,
        status: "pending",
        requestedAt: now,
        processedAt: null,
        note: null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
