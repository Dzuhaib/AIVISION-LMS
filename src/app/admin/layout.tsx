import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PortalTabs, type PortalTab } from "@/components/portal-tabs";

const TABS: PortalTab[] = [
  { href: "/admin", label: "Overview", icon: "dashboard", exact: true },
  { href: "/admin/kyc", label: "KYC", icon: "kyc" },
  { href: "/admin/courses", label: "Courses", icon: "courses" },
  { href: "/admin/reviews", label: "Reviews", icon: "reviews" },
  { href: "/admin/payouts", label: "Payouts", icon: "wallet" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[70vh] bg-bg">
      <div className="border-b border-line bg-card">
        <div className="container-x flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/admin" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-grape text-white transition-transform group-hover:-rotate-3">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block font-display text-sm leading-none font-bold tracking-tight">Admin console</span>
              <span className="mt-1 block text-[9px] font-extrabold tracking-[0.2em] text-muted uppercase">
                Smart Vision operations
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
