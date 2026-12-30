import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { PortalTabs, type PortalTab } from "@/components/portal-tabs";

const TABS: PortalTab[] = [
  { href: "/instructor", label: "Overview", icon: "dashboard", exact: true },
  { href: "/instructor/courses", label: "My courses", icon: "courses" },
  { href: "/instructor/questions", label: "Questions", icon: "message" },
  { href: "/instructor/payouts", label: "Payouts", icon: "wallet" },
];

export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[70vh] bg-bg">
      <div className="border-b border-line bg-card">
        <div className="container-x flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/instructor" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-brand transition-transform group-hover:-rotate-3">
              <GraduationCap className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block font-display text-sm leading-none font-bold tracking-tight">
                Instructor studio
              </span>
              <span className="mt-1 block text-[9px] font-extrabold tracking-[0.2em] text-muted uppercase">
                Teach · Build · Earn
              </span>
            </span>
          </Link>
          <PortalTabs tabs={TABS} />
        </div>
      </div>
      {children}
    </div>
  );
}
