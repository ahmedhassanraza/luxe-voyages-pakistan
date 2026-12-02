import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InquiriesTable, type AdminInquiry } from "@/components/admin/inquiries-table";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  await requireAdmin();

  const inquiries = await prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" } });

  const rows: AdminInquiry[] = inquiries.map((i) => ({
    id: i.id,
    name: i.name,
    email: i.email,
    phone: i.phone,
    subject: i.subject,
    message: i.message,
    type: i.type,
    status: i.status,
    createdAt: i.createdAt.toISOString(),
  }));

  const open = rows.filter((r) => r.status !== "RESOLVED").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The inbox</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Inquiries</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {rows.length} total · {open} open. Enquiries from the website and cancellation requests.
        </p>
      </div>

      <InquiriesTable inquiries={rows} />
    </div>
  );
}
