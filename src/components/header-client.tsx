"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  ChevronDown,
  Clapperboard,
  Compass,
  Flame,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { NotificationItem, User } from "@/lib/types";
import { timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { Avatar } from "./avatar";

const publicLinks = [
  { href: "/courses", label: "Explore" },
  { href: "/reels", label: "Reels" },
  { href: "/#career-paths", label: "Career paths" },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  award: Award,
  flame: Flame,
  message: MessageSquare,
  users: Users,
  shield: ShieldCheck,
  book: BookOpen,
  flag: Sparkles,
  wallet: Wallet,
};

function notificationIcon(icon: string | null) {
  const Icon = (icon && iconMap[icon]) || Bell;
  return <Icon className="h-4 w-4" />;
}

export function HeaderClient({ user, initialUnread }: { user: User | null; initialUnread: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<"bell" | "user" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const loadNotifications = useCallback(async () => {
    setLoadingNotifications(true);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications ?? []);
        setUnread(data.unread ?? 0);
        setNotificationsLoaded(true);
      }
    } finally {
      setLoadingNotifications(false);
    }
  }, []);

  function toggleBell() {
    if (open === "bell") {
      setOpen(null);
      return;
    }
    setOpen("bell");
    void loadNotifications();
  }

  async function markAllRead() {
    setUnread(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read_all" }),
    });
    router.refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const studioHref = user?.role === "admin" ? "/admin" : user?.role === "instructor" ? "/instructor" : "/dashboard";
  const studioLabel = user?.role === "admin" ? "Admin" : user?.role === "instructor" ? "Studio" : "My learning";

  const userMenu =
    user?.role === "instructor"
      ? [
          { href: "/instructor", label: "Dashboard", icon: LayoutDashboard },
          { href: "/instructor/courses", label: "My courses", icon: BookOpen },
          { href: "/instructor/courses/new", label: "Create a course", icon: PlusCircle },
          { href: "/instructor/payouts", label: "Earnings & payouts", icon: Wallet },
          { href: "/instructor/onboarding", label: "KYC & profile", icon: ShieldCheck },
        ]
      : user?.role === "admin"
        ? [
            { href: "/admin", label: "Overview", icon: LayoutDashboard },
            { href: "/admin/kyc", label: "KYC verification", icon: ShieldCheck },
            { href: "/admin/courses", label: "Course moderation", icon: BookOpen },
            { href: "/admin/payouts", label: "Payouts", icon: Wallet },
            { href: "/admin/settings", label: "Commission settings", icon: Settings },
          ]
        : [
            { href: "/dashboard", label: "My learning", icon: LayoutDashboard },
            { href: "/certificates", label: "Certificates", icon: Award },
            { href: "/courses", label: "Browse courses", icon: Compass },
          ];

  return (
    <>
      <header ref={headerRef} className="glass sticky top-0 z-50 border-b">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-7">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex">
              {publicLinks.map((link) => {
                const active = link.href === "/courses" ? pathname.startsWith("/courses") : pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                      active ? "bg-paper2 text-ink" : "text-muted hover:text-ink"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {user && (
                <Link
                  href={studioHref}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    pathname.startsWith(studioHref) ? "bg-paper2 text-ink" : "text-muted hover:text-ink"
                  )}
                >
                  {studioLabel}
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {user ? (
              <>
                {user.role === "student" && (
                  <span className="mr-1 hidden items-center gap-1 rounded-full bg-paper2 px-2.5 py-1.5 text-xs font-extrabold sm:inline-flex">
                    <Flame className="h-3.5 w-3.5 text-coral" />
                    {user.streak}
                  </span>
                )}
                <div className="relative">
                  <button
                    type="button"
                    onClick={toggleBell}
                    className="icon-btn relative"
                    aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
                  >
                    <Bell className="h-[18px] w-[18px]" />
                    {unread > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[9px] font-extrabold text-white">
                        {unread > 9 ? "9+" : unread}
                      </span>
                    )}
                  </button>
                  {open === "bell" && (
                    <div className="card absolute right-0 mt-2 w-[min(92vw,380px)] overflow-hidden shadow-[var(--shadow)]">
                      <div className="flex items-center justify-between border-b px-4 py-3">
                        <p className="font-display text-sm font-bold">Notifications</p>
                        <button
                          type="button"
                          onClick={markAllRead}
                          disabled={unread === 0}
                          className="inline-flex items-center gap-1 text-xs font-bold text-muted transition-colors hover:text-ink disabled:opacity-40"
                        >
                          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                        </button>
                      </div>
                      <div className="max-h-[380px] overflow-y-auto">
                        {loadingNotifications && !notificationsLoaded ? (
                          <p className="p-6 text-center text-sm text-muted">Loading…</p>
                        ) : notifications.length === 0 ? (
                          <p className="p-6 text-center text-sm text-muted">You&apos;re all caught up.</p>
                        ) : (
                          notifications.map((n) => {
                            const body = (
                              <div
                                className={cn(
                                  "flex gap-3 border-b px-4 py-3 transition-colors last:border-0 hover:bg-paper2",
                                  !n.read && "bg-brandsoft"
                                )}
                              >
                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper2 text-ink">
                                  {notificationIcon(n.icon)}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-[13px] leading-snug font-bold">{n.title}</p>
                                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{n.body}</p>
                                  <p className="mt-1 text-[10px] font-semibold text-muted">{timeAgo(n.createdAt)}</p>
                                </div>
                              </div>
                            );
                            return n.link ? (
                              <Link key={n.id} href={n.link} onClick={() => setOpen(null)} className="block">
                                {body}
                              </Link>
                            ) : (
                              <div key={n.id}>{body}</div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpen(open === "user" ? null : "user")}
                    className="flex items-center gap-1 rounded-full p-0.5 pr-1 transition-colors hover:bg-paper2"
                    aria-label="Open account menu"
                  >
                    <Avatar name={user.name} color={user.avatarColor} size="sm" />
                    <ChevronDown className="hidden h-3.5 w-3.5 text-muted sm:block" />
                  </button>
                  {open === "user" && (
                    <div className="card absolute right-0 mt-2 w-64 overflow-hidden p-2 shadow-[var(--shadow)]">
                      <div className="px-3 py-2.5">
                        <p className="truncate text-sm font-bold">{user.name}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                        <span className="chip chip-brand mt-2 !text-[10px] uppercase">
                          {user.role === "admin" ? "Super admin" : user.role === "instructor" ? "Instructor" : "Student"}
                        </span>
                      </div>
                      <div className="my-1 border-t" />
                      {userMenu.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-paper2"
                        >
                          <item.icon className="h-4 w-4 text-muted" />
                          {item.label}
                        </Link>
                      ))}
                      <div className="my-1 border-t" />
                      <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-coral transition-colors hover:bg-paper2"
                      >
                        <LogOut className="h-4 w-4" /> Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-1 sm:flex">
                <Link href="/login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Get started
                </Link>
              </div>
            )}
            <button
              type="button"
              className="icon-btn md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t md:hidden">
            <div className="container-page space-y-1 py-4">
              {publicLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center rounded-xl px-3 py-3 text-sm font-bold transition-colors hover:bg-paper2"
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <div className="my-2 border-t" />
                  {userMenu.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-colors hover:bg-paper2"
                    >
                      <item.icon className="h-4 w-4 text-muted" /> {item.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-coral transition-colors hover:bg-paper2"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link href="/login" className="btn btn-outline">
                    Log in
                  </Link>
                  <Link href="/register" className="btn btn-primary">
                    Get started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <nav className="glass fixed inset-x-0 bottom-0 z-40 border-t md:hidden" aria-label="Mobile navigation">
        <div className="mx-auto grid max-w-md grid-cols-4">
          <TabItem href="/" label="Home" icon={Home} active={pathname === "/"} />
          <TabItem href="/courses" label="Explore" icon={Compass} active={pathname.startsWith("/courses")} />
          <TabItem href="/reels" label="Reels" icon={Clapperboard} active={pathname.startsWith("/reels")} />
          {user ? (
            <TabItem
              href={studioHref}
              label={studioLabel}
              icon={user.role === "admin" ? ShieldCheck : GraduationCap}
              active={pathname.startsWith(studioHref)}
            />
          ) : (
            <TabItem href="/login" label="Log in" icon={GraduationCap} active={pathname.startsWith("/login")} />
          )}
        </div>
      </nav>
    </>
  );
}

function TabItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold transition-colors",
        active ? "text-ink" : "text-muted"
      )}
    >
      <span
        className={cn(
          "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
          active && "bg-brand text-[#0c120e]"
        )}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      {label}
    </Link>
  );
}
