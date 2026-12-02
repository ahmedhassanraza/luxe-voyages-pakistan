import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <DashboardShell user={{ name: user.name, email: user.email }} role="CUSTOMER" badge={unread}>
      {children}
    </DashboardShell>
  );
}
