import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PaymentsTable, type AdminPayment } from "@/components/admin/payments-table";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requireAdmin();

  const payments = await prisma.payment.findMany({
    include: {
      booking: {
        include: {
          user: { select: { name: true, email: true } },
          package: { select: { title: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows: AdminPayment[] = payments.map((p) => ({
    id: p.id,
    invoiceNo: p.invoiceNo,
    transactionRef: p.transactionRef,
    amount: p.amount,
    refundAmount: p.refundAmount,
    method: p.method,
    status: p.status,
    createdAt: p.createdAt.toISOString(),
    paidAt: p.paidAt ? p.paidAt.toISOString() : null,
    customer: p.booking.user.name,
    email: p.booking.user.email,
    reference: p.booking.reference,
    journey: p.booking.package.title,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The ledger</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Payments</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          Every invoice, payment and refund across the atelier.
        </p>
      </div>

      <PaymentsTable payments={rows} />
    </div>
  );
}
