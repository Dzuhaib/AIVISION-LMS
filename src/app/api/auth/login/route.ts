import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getAuthUserByEmail, safeNextPath, setSessionCookie } from "@/lib/auth";
import { touchStreakAndXp } from "@/lib/data";
import { handleApiError, parseJson } from "@/lib/http";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
  next: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await parseJson(req);
    const data = schema.parse(body);
    const user = await getAuthUserByEmail(data.email);
    if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
      return NextResponse.json({ error: "Incorrect email or password. Try the demo accounts below." }, { status: 401 });
    }
    touchStreakAndXp(user.id, 0);
    await setSessionCookie(user.id);
    const home = user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/dashboard";
    const redirect = data.next ? safeNextPath(data.next, home) : home;
    return NextResponse.json({ ok: true, redirect });
  } catch (error) {
    return handleApiError(error);
  }
}
