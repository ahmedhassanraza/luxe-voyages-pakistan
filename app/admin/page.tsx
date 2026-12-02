import Link from "next/link";
import {
  ArrowUpRight,
  CalendarRange,
  CreditCard,
  Globe2,
  MessageSquare,
  Package,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { RevenueChart, CategoryChart } from "@/components/admin/charts";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const monthLabel = (d: Date) => d.toLocaleString("en-US", { month: "short" });

export default async function AdminOverview() {
  const admin = await requireAdmin();

  const [bookings, customers, packages, destinations, payments, inquiries, unread] = await Promise.all([
    prisma.booking.findMany({
      include: {
        package: { select: { title: true, image: true } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.tourPackage.count({ where: { status: "ACTIVE" } }),
    prisma.destination.count({ where: { published: true } }),
    prisma.payment.findMany({ where: { status: "PAID" } }),
    prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.contactInquiry.count({ where: { status: "NEW" } }),
  ]);

  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const pendingBookings = bookings.filter((b) => b.status === "PENDING").length;
  const confirmed = bookings.filter((b) => ["CONFIRMED", "COMPLETED"].includes(b.status)).length;

  // Last 6 months series
  const months: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: monthLabel(d) });
  }

  const revenueSeries = months.map((m) => {
    const monthBookings = bookings.filter((b) => monthKey(new Date(b.createdAt)) === m.key);
    const monthRevenue = payments
      .filter((p) => p.paidAt && monthKey(new Date(p.paidAt)) === m.key)
      .reduce((s, p) => s + p.amount, 0);
    return { month: m.label, revenue: monthRevenue, bookings: monthBookings.length };
  });

  const categoryMap = new Map<string, number>();
  for (const b of bookings) {
    const key = b.package.title.split(" ").slice(0, 2).join(" ");
    categoryMap.set(key, (categoryMap.get(key) ?? 0) + 1);
  }
  const categoryData = [...categoryMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const topPackages = new Map<string, { title: string; image: string; count: number; revenue: number }>();
  for (const b of bookings) {
    const existing = topPackages.get(b.packageId) ?? {
      title: b.package.title,
      image: b.package.image,
      count: 0,
      revenue: 0,
    };
    existing.count += 1;
    existing.revenue += b.totalAmount;
    topPackages.set(b.packageId, existing);
  }
  const top = [...topPackages.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 4);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Atelier overview</p>
          <h2 className="mt-2 font-display text-[34px] leading-[1.05] text-ink sm:text-[40px]">
            {greeting}, {admin.name.split(" ")[0]}.
          </h2>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-ink/45">
            {pendingBookings > 0
              ? `${pendingBookings} reservation${pendingBookings === 1 ? "" : "s"} awaiting confirmation, ${unread} new inquiries.`
              : `Everything is confirmed. ${unread} new inquiries waiting.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/reports" className="btn-outline btn-sm">
            View reports
          </Link>
          <Link href="/admin/bookings" className="btn-dark btn-sm">
            Manage bookings
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatCurrency(revenue)}
          caption={`${payments.length} paid invoices`}
          icon={Wallet}
          href="/admin/payments"
          accent
        />
        <StatCard
          label="Bookings"
          value={bookings.length}
          caption={`${confirmed} confirmed · ${pendingBookings} pending`}
          icon={CalendarRange}
          href="/admin/bookings"
        />
        <StatCard
          label="Customers"
          value={customers}
          caption="Registered guests"
          icon={Users}
          href="/admin/customers"
        />
        <StatCard
          label="Live journeys"
          value={packages}
          caption={`${destinations} destinations published`}
          icon={Package}
          href="/admin/packages"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5 xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-[22px] text-ink">Revenue, last six months</h3>
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">
                Paid invoices · all journeys
              </p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-medium text-emerald-700">
              <TrendingUp className="h-3 w-3" /> Live
            </span>
          </div>
          <div className="mt-4">
            <RevenueChart data={revenueSeries} />
          </div>
        </div>

        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <h3 className="font-display text-[22px] text-ink">Most booked</h3>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">By revenue</p>
          <div className="mt-4 space-y-3">
            {top.map((p, i) => (
              <div key={p.title} className="flex items-center gap-3">
                <span className="font-display text-[13px] italic text-gold">0{i + 1}</span>
                <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-[2px]">
                  <SmartImage src={p.image} alt={p.title} sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-ink">{p.title}</p>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">
                    {p.count} booking{p.count === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-ink">{formatCurrency(p.revenue)}</p>
              </div>
            ))}
            {top.length === 0 ? (
              <p className="py-8 text-center text-[11px] text-ink/40">No bookings yet.</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper xl:col-span-2">
          <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
            <div>
              <h3 className="font-display text-[22px] text-ink">Recent bookings</h3>
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">
                The last ten reservations
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-forest"
            >
              All <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-ink/[0.06]">
            {bookings.slice(0, 6).map((b) => (
              <div key={b.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand font-display text-[10px] text-forest">
                  {initials(b.user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-ink">
                    {b.user.name} <span className="text-ink/30">· {b.reference}</span>
                  </p>
                  <p className="truncate text-[10px] text-ink/40">{b.package.title}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-[11px] font-medium text-ink">{formatCurrency(b.totalAmount)}</p>
                  <p className="text-[9px] text-ink/35">{formatDate(b.travelDate)}</p>
                </div>
                <Badge status={b.status} />
              </div>
            ))}
            {bookings.length === 0 ? (
              <p className="px-5 py-10 text-center text-[11.5px] text-ink/40">No bookings yet.</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <h3 className="font-display text-[20px] text-ink">Bookings by journey</h3>
            {categoryData.length ? (
              <CategoryChart data={categoryData} />
            ) : (
              <p className="py-10 text-center text-[11px] text-ink/40">No data yet.</p>
            )}
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper">
            <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-3.5">
              <h3 className="flex items-center gap-2 font-display text-[19px] text-ink">
                <MessageSquare className="h-4 w-4 text-gold" /> Inquiries
              </h3>
              <Link
                href="/admin/inquiries"
                className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-forest"
              >
                All
              </Link>
            </div>
            <div className="divide-y divide-ink/[0.06]">
              {inquiries.slice(0, 3).map((i) => (
                <div key={i.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] font-medium text-ink">{i.subject}</p>
                    <Badge status={i.status} />
                  </div>
                  <p className="mt-0.5 truncate text-[10px] text-ink/40">
                    {i.name} · {formatDate(i.createdAt)}
                  </p>
                </div>
              ))}
              {inquiries.length === 0 ? (
                <p className="px-5 py-6 text-center text-[10.5px] text-ink/40">All clear.</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { href: "/admin/destinations", label: "Destinations", icon: Globe2, note: `${destinations} published` },
          { href: "/admin/packages", label: "Tour packages", icon: Package, note: `${packages} active` },
          { href: "/admin/payments", label: "Payments", icon: CreditCard, note: `${formatCurrency(revenue)} collected` },
          { href: "/admin/content", label: "Website content", icon: TrendingUp, note: "Testimonials & offers" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between rounded-[3px] border border-ink/[0.07] bg-paper px-4 py-3.5 transition hover:border-gold/50"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-forest">
                <item.icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink">{item.label}</p>
                <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">{item.note}</p>
              </div>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 text-ink/25 transition group-hover:text-gold" />
          </Link>
        ))}
      </div>
    </div>
  );
}
