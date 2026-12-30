import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, safeNextPath } from "@/lib/auth";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to Smart Vision Learning to continue your courses, track progress, and earn certificates.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.next;
  const user = await getSessionUser();
  if (user) {
    const home = user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/dashboard";
    redirect(next ? safeNextPath(next, home) : home);
  }
  return <LoginForm next={next} />;
}
