import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminBookingsTable, type AdminBooking } from "@/components/admin/bookings-table";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  await requireAdmin();

  const [bookings, paidRevenue] = await Promise.all([
    prisma.booking.findMany({
      include: {
        package: { include: { destination: true } },
        user: { select: { name: true, email: true, phone: true } },
        payment: true,
        travelersList: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
  ]);

  const rows: AdminBooking[] = bookings.map((b) => ({
    id: b.id,
    reference: b.reference,
    status: b.status,
    paymentStatus: b.paymentStatus,
    travelDate: b.travelDate.toISOString(),
    returnDate: b.returnDate ? b.returnDate.toISOString() : null,
    createdAt: b.createdAt.toISOString(),
    travelers: b.travelers,
    rooms: b.rooms,
    totalAmount: b.totalAmount,
    specialRequests: b.specialRequests,
    cancellationReason: b.cancellationReason,
    customer: { name: b.user.name, email: b.user.email, phone: b.user.phone },
    package: {
      title: b.package.title,
      slug: b.package.slug,
      durationDays: b.package.durationDays,
      destination: b.package.destination.name,
      country: b.package.destination.country,
    },
    payment: b.payment
      ? {
          id: b.payment.id,
          invoiceNo: b.payment.invoiceNo,
          status: b.payment.status,
          method: b.payment.method,
          amount: b.payment.amount,
        }
      : null,
    travelersList: b.travelersList.map((t) => ({ id: t.id, fullName: t.fullName })),
  }));

  const pending = bookings.filter((b) => b.status === "PENDING").length;
  const cancelRequests = bookings.filter((b) => b.status === "CANCELLATION_REQUESTED").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Reservations</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Bookings</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {bookings.length} total · {pending} awaiting confirmation · {cancelRequests} cancellation
          {cancelRequests === 1 ? " request" : " requests"} · {formatCurrency(paidRevenue._sum.amount ?? 0)} collected.
        </p>
      </div>

      <AdminBookingsTable bookings={rows} />
    </div>
  );
}
