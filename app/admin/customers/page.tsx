import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CustomersTable, type AdminCustomer } from "@/components/admin/customers-table";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const admin = await requireAdmin();

  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: {
      bookings: {
        include: { payment: true, package: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows: AdminCustomer[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    country: u.country,
    active: u.active,
    createdAt: u.createdAt.toISOString(),
    bookingsCount: u.bookings.length,
    totalSpent: u.bookings.reduce(
      (sum, b) => (b.payment?.status === "PAID" ? sum + b.payment.amount : sum),
      0
    ),
    lastTrip: u.bookings[0]?.package.title ?? null,
  }));

  const active = rows.filter((r) => r.active).length;
  const suspended = rows.length - active;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Guest book</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Customers</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {rows.length} registered guests · {active} active · {suspended} suspended.
        </p>
      </div>

      <CustomersTable customers={rows} currentAdminId={admin.id} />
    </div>
  );
}
