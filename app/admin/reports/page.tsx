import Link from "next/link";
import { ArrowUpRight, CalendarRange, Download, Filter, TrendingUp, Wallet } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RevenueChart, BookingsChart } from "@/components/admin/charts";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function parseDate(value?: string, endOfDay = false) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  if (endOfDay) d.setHours(23, 59, 59, 999);
  else d.setHours(0, 0, 0, 0);
  return d;
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  await requireAdmin();
  const { from, to } = await searchParams;

  const fromDate = parseDate(from);
  const toDate = parseDate(to, true);
  const range = {
    ...(fromDate ? { gte: fromDate } : {}),
    ...(toDate ? { lte: toDate } : {}),
  };
  const hasRange = Boolean(fromDate || toDate);

  const [bookings, payments, newCustomers, inquiries] = await Promise.all([
    prisma.booking.findMany({
      where: hasRange ? { createdAt: range } : {},
      include: { package: { include: { destination: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { status: "PAID", ...(hasRange ? { paidAt: range } : {}) },
    }),
    prisma.user.findMany({
      where: { role: "CUSTOMER", ...(hasRange ? { createdAt: range } : {}) },
      select: { createdAt: true },
    }),
    prisma.contactInquiry.count({ where: hasRange ? { createdAt: range } : {} }),
  ]);

  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const cancelled = bookings.filter((b) => b.status === "CANCELLED").length;
  const avg = bookings.length ? bookings.reduce((s, b) => s + b.totalAmount, 0) / bookings.length : 0;

  // Monthly series within the selected window (or last 6 months)
  const months: { key: string; label: string }[] = [];
  const anchor = fromDate ?? new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1);
  const end = toDate ?? new Date();
  const cursor = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  while (cursor <= end && months.length < 12) {
    months.push({
      key: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`,
      label: cursor.toLocaleString("en-US", { month: "short", year: "2-digit" }),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  if (months.length === 0) {
    months.push({
      key: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}`,
      label: end.toLocaleString("en-US", { month: "short" }),
    });
  }

  const revenueSeries = months.map((m) => ({
    month: m.label,
    revenue: payments
      .filter((p) => p.paidAt && `${p.paidAt.getFullYear()}-${String(p.paidAt.getMonth() + 1).padStart(2, "0")}` === m.key)
      .reduce((s, p) => s + p.amount, 0),
    bookings: bookings.filter(
      (b) => `${b.createdAt.getFullYear()}-${String(b.createdAt.getMonth() + 1).padStart(2, "0")}` === m.key
    ).length,
  }));

  const bookingsSeries = months.map((m) => ({
    month: m.label,
    bookings: bookings.filter(
      (b) => `${b.createdAt.getFullYear()}-${String(b.createdAt.getMonth() + 1).padStart(2, "0")}` === m.key
    ).length,
  }));

  const destinationMap = new Map<string, { name: string; bookings: number; revenue: number }>();
  for (const b of bookings) {
    const key = b.package.destination.name;
    const item = destinationMap.get(key) ?? { name: key, bookings: 0, revenue: 0 };
    item.bookings += 1;
    item.revenue += b.totalAmount;
    destinationMap.set(key, item);
  }
  const topDestinations = [...destinationMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);

  const packageMap = new Map<string, { title: string; bookings: number; revenue: number }>();
  for (const b of bookings) {
    const item = packageMap.get(b.packageId) ?? { title: b.package.title, bookings: 0, revenue: 0 };
    item.bookings += 1;
    item.revenue += b.totalAmount;
    packageMap.set(b.packageId, item);
  }
  const topPackages = [...packageMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);

  const exportHref = `/api/admin/reports/export${from || to ? `?${new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString()}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The numbers</p>
          <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Reports</h2>
          <p className="mt-1.5 text-[12px] text-ink/45">
            {fromDate || toDate
              ? `${fromDate ? formatDate(fromDate) : "Beginning"} — ${toDate ? formatDate(toDate) : "today"}`
              : "All time · filter by date to narrow the view."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a href={exportHref} className="btn-outline btn-sm">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      <form className="flex flex-col gap-3 rounded-[4px] border border-ink/[0.07] bg-paper p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="from">
            From
          </label>
          <input id="from" name="from" type="date" defaultValue={from ?? ""} className="input" />
        </div>
        <div className="flex-1">
          <label className="label" htmlFor="to">
            To
          </label>
          <input id="to" name="to" type="date" defaultValue={to ?? ""} className="input" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-dark btn-sm h-[42px]">
            <Filter className="h-3.5 w-3.5" /> Apply
          </button>
          {hasRange ? (
            <Link href="/admin/reports" className="btn-outline btn-sm h-[42px]">
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Revenue collected", value: formatCurrency(revenue), note: `${payments.length} paid invoices`, icon: Wallet },
          { label: "Bookings", value: bookings.length, note: `${cancelled} cancelled`, icon: CalendarRange },
          { label: "Average booking", value: formatCurrency(avg), note: "Per reservation", icon: TrendingUp },
          { label: "New customers", value: newCustomers.length, note: `${inquiries} inquiries`, icon: TrendingUp },
        ].map((k) => (
          <div key={k.label} className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-start justify-between">
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/40">
                {k.label}
              </p>
              <k.icon className="h-3.5 w-3.5 text-gold" />
            </div>
            <p className="mt-2 font-display text-[30px] leading-none text-ink">{k.value}</p>
            <p className="mt-1.5 text-[9.5px] text-ink/35">{k.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <h3 className="font-display text-[21px] text-ink">Revenue</h3>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">Paid invoices over time</p>
          <div className="mt-3">
            <RevenueChart data={revenueSeries} />
          </div>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <h3 className="font-display text-[21px] text-ink">Bookings</h3>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">Reservations created</p>
          <div className="mt-3">
            <BookingsChart data={bookingsSeries} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
          <div className="border-b border-ink/[0.06] px-5 py-4">
            <h3 className="font-display text-[21px] text-ink">Top destinations</h3>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">By booking value</p>
          </div>
          <div className="divide-y divide-ink/[0.06]">
            {topDestinations.map((d, i) => (
              <div key={d.name} className="flex items-center gap-3 px-5 py-3">
                <span className="font-display text-[12px] italic text-gold">0{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-ink">{d.name}</p>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">
                    {d.bookings} booking{d.bookings === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-ink">{formatCurrency(d.revenue)}</p>
              </div>
            ))}
            {topDestinations.length === 0 ? (
              <p className="px-5 py-10 text-center text-[11px] text-ink/40">No data in this range.</p>
            ) : null}
          </div>
        </div>

        <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
          <div className="border-b border-ink/[0.06] px-5 py-4">
            <h3 className="font-display text-[21px] text-ink">Top journeys</h3>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">By booking value</p>
          </div>
          <div className="divide-y divide-ink/[0.06]">
            {topPackages.map((p, i) => (
              <div key={p.title} className="flex items-center gap-3 px-5 py-3">
                <span className="font-display text-[12px] italic text-gold">0{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-ink">{p.title}</p>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">
                    {p.bookings} booking{p.bookings === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-ink">{formatCurrency(p.revenue)}</p>
              </div>
            ))}
            {topPackages.length === 0 ? (
              <p className="px-5 py-10 text-center text-[11px] text-ink/40">No data in this range.</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
          <div>
            <h3 className="font-display text-[21px] text-ink">Reservations in range</h3>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">
              {bookings.length} records
            </p>
          </div>
          <Link
            href="/admin/bookings"
            className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-forest"
          >
            Manage <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Journey</th>
                <th>Booked</th>
                <th>Travel</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.slice(0, 12).map((b) => (
                <tr key={b.id}>
                  <td className="font-medium text-ink">{b.reference}</td>
                  <td className="text-[10.5px] text-ink/55">{b.user.name}</td>
                  <td className="max-w-[220px] truncate text-[10.5px] text-ink/55">{b.package.title}</td>
                  <td className="text-[10.5px] text-ink/55">{formatDate(b.createdAt)}</td>
                  <td className="text-[10.5px] text-ink/55">{formatDate(b.travelDate)}</td>
                  <td className="text-[11px] font-medium text-ink">{formatCurrency(b.totalAmount)}</td>
                  <td><Badge status={b.status} /></td>
                </tr>
              ))}
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[11px] text-ink/40">
                    No reservations in this range.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
