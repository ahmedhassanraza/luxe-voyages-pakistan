import Link from "next/link";
import { Download, Wallet, ArrowUpRight, ReceiptText } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserDashboardData } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { PayNowButton } from "@/components/dashboard/booking-actions";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const user = await requireUser();
  const { payments, stats } = await getUserDashboardData(user.id);
  const pending = payments.filter((p) => p.status === "PENDING");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Your account</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Payments & invoices</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          Every payment, receipt and refund — kept tidy.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <p className="text-[9px] uppercase tracking-[0.18em] text-ink/40">Total paid</p>
          <p className="mt-2 font-display text-[32px] leading-none text-ink">{formatCurrency(stats.totalSpent)}</p>
          <p className="mt-1 text-[10px] text-ink/35">Across all journeys</p>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <p className="text-[9px] uppercase tracking-[0.18em] text-ink/40">Outstanding</p>
          <p className="mt-2 font-display text-[32px] leading-none text-ink">
            {formatCurrency(pending.reduce((sum, p) => sum + p.amount, 0))}
          </p>
          <p className="mt-1 text-[10px] text-ink/35">
            {pending.length} {pending.length === 1 ? "invoice" : "invoices"} awaiting payment
          </p>
        </div>
        <div className="rounded-[4px] border border-gold/25 bg-gradient-to-br from-[#12312c] to-ink p-5 text-cream">
          <Wallet className="h-4 w-4 text-gold" />
          <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-cream/40">Payment protection</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-cream/60">
            All payments held securely and protected under our booking terms.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
          <h3 className="font-display text-[22px] text-ink">Transaction history</h3>
          <span className="text-[9px] uppercase tracking-[0.16em] text-ink/35">{payments.length} records</span>
        </div>

        {payments.length === 0 ? (
          <div className="p-12 text-center">
            <ReceiptText className="mx-auto h-6 w-6 text-gold" />
            <p className="mt-3 font-display text-[22px] text-ink">No payments yet.</p>
            <p className="mt-1 text-[11.5px] text-ink/40">They will appear here after your first booking.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="table-luxe">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Journey</th>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th className="text-right">Amount</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <p className="font-medium text-ink">{p.invoiceNo}</p>
                        <p className="text-[9.5px] text-ink/35">{p.transactionRef.slice(0, 18)}</p>
                      </td>
                      <td>
                        <Link href={`/dashboard/bookings/${p.bookingId}`} className="text-[12px] text-ink/70 hover:text-forest">
                          {p.booking.package.title}
                        </Link>
                        <p className="text-[9.5px] text-ink/35">{p.booking.reference}</p>
                      </td>
                      <td className="text-[11.5px] text-ink/55">{formatDate(p.createdAt)}</td>
                      <td className="text-[11px] uppercase tracking-[0.1em] text-ink/45">
                        {p.method.replace("_", " ")}
                      </td>
                      <td><Badge status={p.status} /></td>
                      <td className="text-right text-[12px] font-medium text-ink">{formatCurrency(p.amount)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          {p.status === "PENDING" ? (
                            <PayNowButton paymentId={p.id} amount={formatCurrency(p.amount)} compact />
                          ) : null}
                          <Link
                            href={`/dashboard/payments/${p.id}/invoice`}
                            className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest hover:text-gold"
                          >
                            <Download className="h-3 w-3" /> Invoice
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink/[0.06] sm:hidden">
              {payments.map((p) => (
                <div key={p.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-ink">{p.invoiceNo}</p>
                      <p className="mt-0.5 text-[11px] text-ink/50">{p.booking.package.title}</p>
                      <p className="mt-0.5 text-[9.5px] text-ink/30">{formatDate(p.createdAt)}</p>
                    </div>
                    <Badge status={p.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="font-display text-[20px] text-ink">{formatCurrency(p.amount)}</p>
                    <Link
                      href={`/dashboard/payments/${p.id}/invoice`}
                      className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest"
                    >
                      <Download className="h-3 w-3" /> Invoice
                    </Link>
                  </div>
                  {p.status === "PENDING" ? (
                    <div className="mt-2">
                      <PayNowButton paymentId={p.id} amount={formatCurrency(p.amount)} compact />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-[3px] border border-ink/[0.07] bg-paper px-5 py-4 text-[10.5px] leading-relaxed text-ink/45">
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p>
          Need a consolidated statement for a visa or expenses claim?{" "}
          <Link href="/dashboard/support" className="font-medium text-forest underline">
            Ask your designer
          </Link>{" "}
          and we will prepare one.
        </p>
      </div>
    </div>
  );
}
