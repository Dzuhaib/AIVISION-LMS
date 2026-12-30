"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  MessageCircle,
  Settings,
  ShieldCheck,
  Star,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  courses: BookOpen,
  wallet: Wallet,
  message: MessageCircle,
  kyc: ShieldCheck,
  reviews: Star,
  settings: Settings,
};

export interface PortalTab {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
  exact?: boolean;
  badge?: number;
}

export function PortalTabs({ tabs }: { tabs: PortalTab[] }) {
  const pathname = usePathname();

  return (
    <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto" aria-label="Portal navigation">
      {tabs.map((tab) => {
        const Icon = ICONS[tab.icon] ?? LayoutDashboard;
        const active = tab.exact ? pathname === tab.href : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors",
              active ? "bg-ink text-bg" : "text-muted hover:bg-surface hover:text-ink"
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="h-3.5 w-3.5" />
            {tab.label}
            {typeof tab.badge === "number" && tab.badge > 0 && (
              <span
                className={cn(
                  "ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold",
                  active ? "bg-brand text-[#0c120e]" : "bg-coral text-white"
                )}
              >
                {tab.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
