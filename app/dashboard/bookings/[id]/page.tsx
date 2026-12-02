import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Download,
  MapPin,
  MessageSquare,
  Users,
  BedDouble,
  Sparkles,
  Clock3,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { PayNowButton, CancelRequestButton } from "@/components/dashboard/booking-actions";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { created } = await searchParams;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      package: { include: { destination: true, itinerary: { orderBy: { day: "asc" } } } },
      payment: true,
      travelersList: true,
    },
  });

  if (!booking || booking.userId !== user.id) notFound();

  const balance = booking.payment?.status === "PAID" ? 0 : booking.totalAmount;

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/bookings"
        className="inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.18em] text-ink/40 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All journeys
      </Link>

      {created ? (
        <div className="flex items-start gap-3 rounded-[3px] border border-emerald-200 bg-emerald-50 px-4 py-3.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="text-[12px] font-medium text-emerald-800">Your reservation is in — beautifully done.</p>
            <p className="mt-0.5 text-[11px] text-emerald-700/75">
              Reference {booking.reference}. Camille will confirm availability within one working day,
              and your invoice is ready below.
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge status={booking.status} />
            <span className="text-[9px] uppercase tracking-[0.2em] text-ink/35">Reference {booking.reference}</span>
          </div>
          <h2 className="mt-3 font-display text-[32px] leading-tight text-ink sm:text-[40px]">
            {booking.package.title}
          </h2>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink/45">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold" /> {booking.package.destination.name},{" "}
              {booking.package.destination.country}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-gold" /> {formatDate(booking.travelDate)} —{" "}
              {formatDate(booking.returnDate)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {booking.payment && booking.payment.status === "PENDING" ? (
            <PayNowButton paymentId={booking.payment.id} amount={formatCurrency(booking.totalAmount)} />
          ) : null}
          <Link href={`/packages/${booking.package.slug}`} className="btn-outline btn-sm">
            View journey
          </Link>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
            <div className="relative h-[260px] sm:h-[320px]">
              <SmartImage src={booking.package.image} alt={booking.package.title} sizes="800px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
                <div>
                  <p className="text-[8.5px] uppercase tracking-[0.24em] text-gold-soft">
                    {booking.package.style} · {booking.package.durationDays} days
                  </p>
                  <p className="mt-1 font-display text-[24px] text-white">{booking.package.accommodation}</p>
                </div>
                <span className="rounded-full border border-white/25 bg-ink/30 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-white/80 backdrop-blur">
                  {booking.package.destination.region}
                </span>
              </div>
            </div>

            <div className="grid gap-px bg-ink/[0.06] sm:grid-cols-3">
              {[
                { icon: CalendarDays, label: "Departure", value: formatDate(booking.travelDate) },
                { icon: Clock3, label: "Duration", value: `${booking.package.durationDays} days` },
                { icon: Users, label: "Party", value: `${booking.travelers} travellers · ${booking.rooms} rooms` },
              ].map((item) => (
                <div key={item.label} className="bg-paper p-4">
                  <item.icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  <p className="mt-2 text-[8.5px] uppercase tracking-[0.18em] text-ink/35">{item.label}</p>
                  <p className="mt-0.5 text-[12px] font-medium text-ink">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[22px] text-ink">Travellers</h3>
              <span className="text-[9px] uppercase tracking-[0.16em] text-ink/35">
                {booking.travelersList.length} guests
              </span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {booking.travelersList.map((t, i) => (
                <div key={t.id} className="flex items-center gap-3 rounded-[3px] border border-ink/[0.06] bg-cream/50 px-3 py-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest font-display text-[10px] text-cream">
                    {initials(t.fullName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-medium text-ink">{t.fullName}</p>
                    <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">
                      {i === 0 ? "Lead guest" : "Guest"} {t.age ? `· Age ${t.age}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {booking.specialRequests ? (
              <div className="mt-4 rounded-[3px] bg-sand/60 p-4">
                <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/40">Your notes</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink/60">{booking.specialRequests}</p>
              </div>
            ) : null}
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[22px] text-ink">The days ahead</h3>
              <Link href={`/packages/${booking.package.slug}`} className="text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
                Full itinerary
              </Link>
            </div>
            <div className="mt-4 space-y-0 divide-y divide-ink/[0.06]">
              {booking.package.itinerary.slice(0, 4).map((d) => (
                <div key={d.id} className="flex gap-3 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-[10px] text-forest">
                    {String(d.day).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-medium text-ink">{d.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-[10.5px] text-ink/45">{d.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <h3 className="font-display text-[22px] text-ink">Payment</h3>
            <div className="mt-3 flex items-center justify-between rounded-[3px] bg-sand/60 px-3 py-2.5">
              <span className="text-[9px] uppercase tracking-[0.16em] text-ink/40">Status</span>
              <Badge status={booking.paymentStatus} />
            </div>
            <div className="mt-4 space-y-2.5 text-[11.5px]">
              <p className="flex items-center justify-between text-ink/50">
                <span>
                  {formatCurrency(booking.package.price)} × {booking.travelers}
                </span>
                <span className="text-ink">{formatCurrency(booking.totalAmount)}</span>
              </p>
              <p className="flex items-center justify-between text-ink/50">
                <span>Taxes & planning</span>
                <span className="text-emerald-700">Included</span>
              </p>
              <div className="flex items-center justify-between border-t border-ink/[0.08] pt-2.5">
                <span className="text-[9px] uppercase tracking-[0.16em] text-ink/45">Total</span>
                <span className="font-display text-[26px] leading-none text-ink">{formatCurrency(booking.totalAmount)}</span>
              </div>
              {balance > 0 ? (
                <p className="rounded-[3px] bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
                  Balance of {formatCurrency(balance)} due. In development mode you can simulate payment
                  instantly.
                </p>
              ) : (
                <p className="flex items-center gap-1.5 rounded-[3px] bg-emerald-50 px-3 py-2 text-[10px] text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Paid in full — thank you.
                </p>
              )}
            </div>
            <div className="mt-4 space-y-2">
              {booking.payment ? (
                <Link href={`/dashboard/payments/${booking.payment.id}/invoice`} className="btn-outline w-full">
                  <Download className="h-3.5 w-3.5" /> Invoice {booking.payment.invoiceNo}
                </Link>
              ) : null}
              {booking.payment && booking.payment.status === "PENDING" ? (
                <PayNowButton paymentId={booking.payment.id} amount={formatCurrency(booking.totalAmount)} />
              ) : null}
              {["PENDING", "CONFIRMED"].includes(booking.status) ? (
                <CancelRequestButton bookingId={booking.id} />
              ) : null}
            </div>
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <p className="text-[8.5px] uppercase tracking-[0.2em] text-ink/35">Your designer</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 font-display text-[14px] text-forest">
                CM
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">Camille Moreau</p>
                <p className="text-[10px] text-ink/40">Senior travel designer · Paris</p>
              </div>
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-ink/45">
              I look after this journey personally. If anything changes, message me — I would rather
              hear it early.
            </p>
            <Link href="/dashboard/support" className="btn-gold mt-4 w-full">
              <MessageSquare className="h-3.5 w-3.5" /> Message Camille
            </Link>
          </div>

          <div className="rounded-[4px] bg-pine p-5 text-cream">
            <Sparkles className="h-4 w-4 text-gold" />
            <p className="mt-2 font-display text-[19px] leading-snug">Travelling with us again?</p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-cream/45">
              Returning guests receive a complimentary private transfer and a room upgrade where
              available.
            </p>
            <Link href="/packages" className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
              Explore journeys <BedDouble className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
