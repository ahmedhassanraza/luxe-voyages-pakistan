"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutDashboard,
  CalendarRange,
  Heart,
  Wallet,
  UserRound,
  LifeBuoy,
  Bell,
  Compass,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
  MapPin,
  Package,
  Users,
  CreditCard,
  Sparkles,
  Mail,
  MessageSquare,
  BarChart3,
  Settings2,
  ChevronRight,
} from "lucide-react";
import { cn, initials } from "@/lib/utils";

const customerNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "My journeys", icon: CalendarRange },
  { href: "/dashboard/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/payments", label: "Payments & invoices", icon: Wallet },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/profile", label: "Profile & security", icon: UserRound },
  { href: "/dashboard/support", label: "Concierge", icon: LifeBuoy },
];

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarRange },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
  { href: "/admin/packages", label: "Tour packages", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/content", label: "Website content", icon: Settings2 },
  { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

const titles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/bookings": "My journeys",
  "/dashboard/wishlist": "Wishlist",
  "/dashboard/payments": "Payments & invoices",
  "/dashboard/profile": "Profile & security",
  "/dashboard/support": "Concierge",
  "/dashboard/notifications": "Notifications",
  "/admin": "Overview",
  "/admin/bookings": "Bookings",
  "/admin/destinations": "Destinations",
  "/admin/packages": "Tour packages",
  "/admin/customers": "Customers",
  "/admin/payments": "Payments",
  "/admin/content": "Website content",
  "/admin/inquiries": "Inquiries",
  "/admin/newsletter": "Newsletter",
  "/admin/reports": "Reports",
};

export function DashboardShell({
  user,
  role,
  badge = 0,
  children,
}: {
  user: { name: string; email: string };
  role: "CUSTOMER" | "ADMIN";
  badge?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nav = role === "ADMIN" ? adminNav : customerNav;

  const title =
    Object.entries(titles)
      .sort((a, b) => b[0].length - a[0].length)
      .find(([key]) => pathname === key || pathname.startsWith(`${key}/`))?.[1] ?? "Dashboard";

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const Sidebar = (
    <div className="flex h-full flex-col bg-ink text-cream">
      <div className="border-b border-white/10 px-5 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <Compass className="h-4.5 w-4.5 text-gold" strokeWidth={1.3} />
          <span className="font-display text-[23px] leading-none">Luxe Voyages</span>
        </Link>
        <p className="mt-2 pl-7 text-[7.5px] uppercase tracking-[0.32em] text-cream/35">
          {role === "ADMIN" ? "Atelier administration" : "Guest atelier"}
        </p>
      </div>

      <div className="mx-4 mt-4 rounded-[3px] border border-white/10 bg-white/[0.04] p-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-display text-[12px] text-gold-soft">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-medium text-cream">{user.name}</p>
            <p className="truncate text-[9.5px] text-cream/40">{user.email}</p>
          </div>
        </div>
      </div>

      <nav className="mt-5 flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 text-[8px] font-semibold uppercase tracking-[0.26em] text-cream/25">
          {role === "ADMIN" ? "Management" : "Your account"}
        </p>
        <div className="space-y-0.5">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const showBadge = item.href === "/dashboard/notifications" || item.href === "/admin/inquiries";
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-[11.5px] transition-colors",
                  active
                    ? "bg-gold/12 text-gold-soft"
                    : "text-cream/55 hover:bg-white/[0.04] hover:text-cream"
                )}
              >
                <item.icon
                  className={cn("h-[15px] w-[15px] shrink-0", active ? "text-gold" : "text-cream/35 group-hover:text-cream/70")}
                  strokeWidth={1.5}
                />
                <span className="flex-1">{item.label}</span>
                {showBadge && badge > 0 ? (
                  <span className="rounded-full bg-gold px-1.5 py-0.5 text-[8.5px] font-bold text-ink">{badge}</span>
                ) : null}
                {active ? <ChevronRight className="h-3 w-3 text-gold/60" /> : null}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 rounded-[3px] border border-gold/20 bg-gradient-to-br from-gold/[0.12] to-transparent p-4">
          <Sparkles className="h-4 w-4 text-gold" />
          <p className="mt-2 font-display text-[17px] leading-snug text-cream">
            {role === "ADMIN" ? "Everything running smoothly." : "A designer, on call."}
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-cream/40">
            {role === "ADMIN"
              ? "All systems operational. 3 inquiries awaiting a reply."
              : "Questions before you travel? We answer within a working day."}
          </p>
          <Link
            href={role === "ADMIN" ? "/admin/inquiries" : "/dashboard/support"}
            className="mt-2.5 inline-flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-gold"
          >
            {role === "ADMIN" ? "Review inquiries" : "Message us"} <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-[11px] text-cream/45 transition hover:bg-white/[0.04] hover:text-cream"
        >
          <Compass className="h-4 w-4" /> View the website
        </Link>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-[3px] px-3 py-2.5 text-[11px] text-cream/45 transition hover:bg-white/[0.04] hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E6]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] lg:block">{Sidebar}</aside>

      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="relative h-full w-[280px]"
            >
              {Sidebar}
              <button
                onClick={() => setOpen(false)}
                className="absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-cream"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-[#F5F0E6]/90 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-ink/10 text-ink/60 lg:hidden"
                aria-label="Open dashboard menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[8px] uppercase tracking-[0.24em] text-ink/35">
                  {role === "ADMIN" ? "Atelier" : "Guest area"}
                </p>
                <h1 className="font-display text-[22px] leading-tight text-ink">{title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {role === "ADMIN" ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.14em] text-emerald-700 sm:flex">
                  <ShieldCheck className="h-3 w-3" /> Admin access
                </span>
              ) : null}
              <Link
                href={role === "ADMIN" ? "/admin/inquiries" : "/dashboard/notifications"}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-white/60 text-ink/55 transition hover:text-ink"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {badge > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[8px] font-bold text-ink">
                    {badge > 9 ? "9+" : badge}
                  </span>
                ) : null}
              </Link>
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-[3px] border border-ink/10 bg-white/60 px-3 py-2 text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink/60 transition hover:border-gold hover:text-ink sm:flex"
              >
                <Compass className="h-3.5 w-3.5" /> Website
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 py-1 pl-1 pr-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest font-display text-[10px] text-cream">
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-[110px] truncate text-[10.5px] font-medium text-ink/70 sm:block">
                  {user.name.split(" ")[0]}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        <footer className="px-6 pb-6 text-center text-[9px] uppercase tracking-[0.18em] text-ink/25 lg:px-8">
          Luxe Voyages · Private travel atelier · {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
