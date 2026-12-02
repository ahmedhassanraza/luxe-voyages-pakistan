import { DashboardShell } from "@/components/dashboard/shell";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newInquiries = await prisma.contactInquiry.count({ where: { status: "NEW" } });
  return (
    <DashboardShell user={{ name: admin.name, email: admin.email }} role="ADMIN" badge={newInquiries}>
      {children}
    </DashboardShell>
  );
}
