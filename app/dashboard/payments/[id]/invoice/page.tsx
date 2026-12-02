import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Compass } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrintButton } from "@/components/dashboard/print-button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      booking: {
        include: {
          package: { include: { destination: true } },
          travelersList: true,
          user: { select: { name: true, email: true, phone: true, country: true } },
        },
      },
    },
  });

  if (!payment) notFound();
  if (user.role !== "ADMIN" && payment.booking.userId !== user.id) notFound();

  const b = payment.booking;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href={`/dashboard/bookings/${b.id}`}
          className="inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.18em] text-ink/40 transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to booking
        </Link>
        <PrintButton />
      </div>

      <div className="mx-auto w-full max-w-3xl rounded-[4px] border border-ink/[0.08] bg-white p-7 shadow-soft sm:p-10 print:border-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-ink/10 pb-7">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-gold" strokeWidth={1.3} />
              <span className="font-display text-[27px] text-ink">Luxe Voyages</span>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-ink/45">
              214 Pacific Avenue
              <br />
              San Francisco, CA 94111
              <br />
              concierge@luxevoyages.com
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-[0.24em] text-gold">
              {payment.status === "PAID" ? "Receipt" : "Proforma invoice"}
            </p>
            <p className="mt-1 font-display text-[26px] text-ink">{payment.invoiceNo}</p>
            <p className="mt-1 text-[10px] text-ink/45">Issued {formatDate(payment.createdAt)}</p>
            <div className="mt-2 flex justify-end">
              <Badge status={payment.status} />
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-7 sm:grid-cols-2">
          <div>
            <p className="text-[8.5px] uppercase tracking-[0.2em] text-ink/35">Billed to</p>
            <p className="mt-2 text-[13px] font-medium text-ink">{b.user.name}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/50">
              {b.user.email}
              {b.user.phone ? (
                <>
                  <br />
                  {b.user.phone}
                </>
              ) : null}
              {b.user.country ? (
                <>
                  <br />
                  {b.user.country}
                </>
              ) : null}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-[8.5px] uppercase tracking-[0.2em] text-ink/35">Journey</p>
            <p className="mt-2 font-display text-[20px] leading-tight text-ink">{b.package.title}</p>
            <p className="mt-1 text-[11px] text-ink/50">
              {b.package.destination.name}, {b.package.destination.country}
              <br />
              {formatDate(b.travelDate)} — {formatDate(b.returnDate)}
              <br />
              Booking reference {b.reference}
            </p>
          </div>
        </div>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-ink/10">
              <th className="py-3 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/40">Description</th>
              <th className="py-3 text-center text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/40">Guests</th>
              <th className="py-3 text-right text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/40">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-ink/10">
              <td className="py-4">
                <p className="text-[12px] font-medium text-ink">
                  {b.package.title} · {b.package.durationDays} days
                </p>
                <p className="mt-0.5 text-[10.5px] text-ink/45">{b.package.accommodation}</p>
                <p className="mt-0.5 text-[10px] text-ink/35">
                  Private guiding, transfers and all included experiences
                </p>
              </td>
              <td className="py-4 text-center text-[12px] text-ink/60">{b.travelers}</td>
              <td className="py-4 text-right text-[12px] text-ink">
                {formatCurrency(b.package.price * b.travelers, b.package.currency)}
              </td>
            </tr>
            <tr>
              <td className="pt-4 text-[11px] text-ink/45" colSpan={2}>
                Taxes, planning and concierge services
              </td>
              <td className="pt-4 text-right text-[11px] text-emerald-700">Included</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 ml-auto w-full max-w-xs space-y-2 border-t border-ink/10 pt-4">
          <p className="flex items-center justify-between text-[11.5px] text-ink/50">
            <span>Subtotal</span>
            <span className="text-ink">{formatCurrency(payment.amount)}</span>
          </p>
          <p className="flex items-center justify-between text-[11.5px] text-ink/50">
            <span>Amount paid</span>
            <span className="text-ink">
              {payment.status === "PAID" ? formatCurrency(payment.amount) : formatCurrency(0)}
            </span>
          </p>
          {payment.refundAmount ? (
            <p className="flex items-center justify-between text-[11.5px] text-ink/50">
              <span>Refunded</span>
              <span className="text-rose-600">{formatCurrency(payment.refundAmount)}</span>
            </p>
          ) : null}
          <p className="flex items-center justify-between border-t border-ink/10 pt-2">
            <span className="text-[9px] uppercase tracking-[0.18em] text-ink/45">
              {payment.status === "PAID" ? "Total paid" : "Balance due"}
            </span>
            <span className="font-display text-[28px] leading-none text-ink">
              {formatCurrency(payment.status === "PAID" ? payment.amount : payment.amount)}
            </span>
          </p>
        </div>

        <div className="mt-8 border-t border-ink/10 pt-5 text-[9.5px] leading-relaxed text-ink/40">
          <p>
            Payment method: {payment.method.replace("_", " ").toLowerCase()} · Transaction{" "}
            {payment.transactionRef}
            {payment.paidAt ? ` · Paid ${formatDate(payment.paidAt)}` : ""}
          </p>
          <p className="mt-1">
            Thank you for travelling with Luxe Voyages. This document is issued electronically and is
            valid without signature. Questions? Write to concierge@luxevoyages.com.
          </p>
        </div>
      </div>
    </div>
  );
}
