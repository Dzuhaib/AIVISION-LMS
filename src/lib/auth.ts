import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";
import { mapUser } from "./data";
import type { Role, User } from "./types";

const COOKIE_NAME = "sv_session";
const SESSION_DAYS = 30;

function secretKey() {
  return new TextEncoder().encode(
    process.env.AUTH_SECRET ?? "smart-vision-learning-dev-secret-change-me-in-production-2026"
  );
}

export async function createSessionToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export async function setSessionCookie(userId: string) {
  const token = await createSessionToken(userId);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function getSessionUser(): Promise<User | null> {
  try {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secretKey());
    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!userId) return null;
    const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(userId) as Record<string, any> | undefined;
    return row ? mapUser(row) : null;
  } catch {
    return null;
  }
}

export async function getAuthUserByEmail(email: string) {
  return getDb()
    .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)")
    .get(email.trim()) as Record<string, any> | undefined;
}

export async function requireUser(nextPath = "/dashboard"): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

const ROLE_HOME: Record<Role, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/dashboard",
};

export async function requireRole(role: Role | Role[], nextPath = "/dashboard"): Promise<User> {
  const user = await requireUser(nextPath);
  const roles = Array.isArray(role) ? role : [role];
  if (!roles.includes(user.role)) redirect(ROLE_HOME[user.role]);
  return user;
}

export function safeNextPath(next: string | null | undefined, fallback = "/dashboard") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
