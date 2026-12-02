import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Users, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserDashboardData } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const tabs = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser();
  const { status = "all" } = await searchParams;
  const { bookings } = await getUserDashboardData(user.id);

  const filtered = bookings.filter((b) => {
    if (status === "upcoming") return ["PENDING", "CONFIRMED"].includes(b.status) && new Date(b.travelDate) >= new Date();
    if (status === "pending") return b.status === "PENDING";
    if (status === "completed") return b.status === "COMPLETED";
    if (status === "cancelled") return ["CANCELLED", "CANCELLATION_REQUESTED"].includes(b.status);
    return true;
  });

  const counts: Record<string, number> = {
    all: bookings.length,
    upcoming: bookings.filter((b) => ["PENDING", "CONFIRMED"].includes(b.status) && new Date(b.travelDate) >= new Date()).length,
    pending: bookings.filter((b) => b.status === "PENDING").length,
    completed: bookings.filter((b) => b.status === "COMPLETED").length,
    cancelled: bookings.filter((b) => ["CANCELLED", "CANCELLATION_REQUESTED"].includes(b.status)).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Your collection</p>
          <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">My journeys</h2>
          <p className="mt-1.5 text-[12px] text-ink/45">
            {bookings.length} bookings · {counts.upcoming} upcoming · every detail in one place.
          </p>
        </div>
        <Link href="/packages" className="btn-dark shrink-0">
          Book another journey
        </Link>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-[3px] border border-ink/[0.07] bg-paper p-1 no-scrollbar">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={`/dashboard/bookings${tab.key === "all" ? "" : `?status=${tab.key}`}`}
            className={`flex shrink-0 items-center gap-1.5 rounded-[2px] px-3.5 py-2.5 text-[10px] font-medium uppercase tracking-[0.12em] transition ${
              status === tab.key ? "bg-ink text-cream" : "text-ink/50 hover:bg-sand hover:text-ink"
            }`}
          >
            {tab.label}
            <span className={`text-[8.5px] ${status === tab.key ? "text-gold" : "text-ink/30"}`}>
              {counts[tab.key]}
            </span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-ink/15 bg-paper p-14 text-center">
          <CalendarDays className="mx-auto h-6 w-6 text-gold" />
          <h3 className="mt-3 font-display text-[26px] text-ink">Nothing here just yet.</h3>
          <p className="mx-auto mt-2 max-w-sm text-[12px] text-ink/45">
            When you reserve a journey it will appear here, with every document and detail attached.
          </p>
          <Link href="/packages" className="btn-gold mt-5">
            Explore journeys
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="group overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper transition hover:border-gold/40 hover:shadow-soft"
            >
              <div className="flex flex-col sm:flex-row">
                <div className="relative h-44 w-full shrink-0 sm:h-auto sm:w-[220px]">
                  <SmartImage src={b.package.image} alt={b.package.title} sizes="220px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent sm:bg-gradient-to-r" />
                  <span className="absolute left-3 top-3">
                    <Badge status={b.status} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[8.5px] uppercase tracking-[0.22em] text-gold">
                          {b.package.destination.name}, {b.package.destination.country}
                        </p>
                        <h3 className="mt-1 font-display text-[24px] leading-tight text-ink">{b.package.title}</h3>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-ink/35">
                          Reference {b.reference} · booked {formatDate(b.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] uppercase tracking-[0.14em] text-ink/35">Total</p>
                        <p className="font-display text-[24px] leading-none text-ink">{formatCurrency(b.totalAmount)}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[10.5px] text-ink/50">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-gold" />
                        {formatDate(b.travelDate)} — {formatDate(b.returnDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-gold" /> {b.travelers} travellers · {b.rooms} rooms
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-gold" /> {b.payment?.status === "PAID" ? "Paid in full" : "Payment pending"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-ink/[0.06] pt-3">
                    <span className="flex items-center gap-1 text-[10px] text-ink/35">
                      <MapPin className="h-3 w-3" /> {b.package.destination.region} · {b.package.durationDays} days
                    </span>
                    <div className="flex items-center gap-2">
                      {b.status === "PENDING" && b.payment?.status === "PENDING" ? (
                        <Link
                          href={`/dashboard/bookings/${b.id}`}
                          className="rounded-[3px] border border-gold/50 bg-gold/10 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Complete payment
                        </Link>
                      ) : null}
                      <Link
                        href={`/dashboard/bookings/${b.id}`}
                        className="flex items-center gap-1.5 rounded-[3px] bg-ink px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream transition hover:bg-forest"
                      >
                        View details <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
