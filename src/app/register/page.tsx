import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, safeNextPath } from "@/lib/auth";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Join Smart Vision Learning as a student or verified instructor. Learn job-ready skills or teach and earn.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; role?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.next;
  const user = await getSessionUser();
  if (user) {
    const home = user.role === "admin" ? "/admin" : user.role === "instructor" ? "/instructor" : "/dashboard";
    redirect(next ? safeNextPath(next, home) : home);
  }
  return <RegisterForm next={next} initialRole={sp.role === "instructor" ? "instructor" : "student"} />;
}
