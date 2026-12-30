import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSessionUser } from "./auth";
import type { Role, User } from "./types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function requireApiUser(roles?: Role | Role[]): Promise<User> {
  const user = await getSessionUser();
  if (!user) throw new ApiError("Please log in to continue.", 401);
  if (roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    if (!allowed.includes(user.role)) throw new ApiError("You don't have permission to do that.", 403);
  }
  return user;
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const message = error.issues?.[0]?.message ?? "Invalid request data.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
  console.error("[api] Unhandled error:", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function parseJson(req: Request): Promise<Record<string, any>> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError("Invalid request body.", 400);
    }
    return body as Record<string, any>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Invalid JSON body.", 400);
  }
}

export function newId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
}

export function nowIso() {
  return new Date().toISOString();
}
