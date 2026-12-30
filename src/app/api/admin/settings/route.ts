import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCommissionPercent } from "@/lib/data";
import { handleApiError, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  commissionPercent: z.coerce
    .number()
    .int("Commission must be a whole number.")
    .min(0, "Commission can't be negative.")
    .max(50, "Keep platform commission at 50% or below."),
});

export async function POST(req: Request) {
  try {
    await requireApiUser("admin");
    const data = schema.parse(await parseJson(req));
    getDb()
      .prepare("INSERT INTO settings (key, value) VALUES ('commission_percent', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .run(String(data.commissionPercent));
    return NextResponse.json({ ok: true, commissionPercent: getCommissionPercent() });
  } catch (error) {
    return handleApiError(error);
  }
}
