import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { AVATAR_COLORS } from "@/lib/constants";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80, "Name is too long."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  role: z.enum(["student", "instructor"]).default("student"),
});

export async function POST(req: Request) {
  try {
    const body = await parseJson(req);
    const data = schema.parse(body);
    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)")
      .get(data.email);
    if (existing) throw new ApiError("An account with this email already exists. Try logging in.", 409);

    const id = newId("u");
    const now = nowIso();
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    db.transaction(() => {
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, avatar_color, headline, bio, xp, streak, last_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, 0, 0, NULL, ?)`
      ).run(id, data.name, data.email.toLowerCase(), bcrypt.hashSync(data.password, 10), data.role, avatarColor, now);
      if (data.role === "instructor") {
        db.prepare("INSERT INTO instructor_profiles (user_id, status) VALUES (?, 'not_started')").run(id);
      }
      notify(id, {
        title: data.role === "instructor" ? "Welcome to the instructor studio" : "Welcome to Smart Vision Learning",
        body:
          data.role === "instructor"
            ? "Complete your KYC verification to unlock your Verified Instructor badge and submit courses."
            : "Your learning journey starts here. Explore courses built around your career goals.",
        link: data.role === "instructor" ? "/instructor/onboarding" : "/courses",
        icon: "sparkles",
      });
    })();

    await setSessionCookie(id);
    return NextResponse.json({
      ok: true,
      redirect: data.role === "instructor" ? "/instructor/onboarding" : "/dashboard",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
