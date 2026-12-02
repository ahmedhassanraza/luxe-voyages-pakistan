import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewsletterTable, type Subscriber } from "@/components/admin/newsletter-table";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  await requireAdmin();

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows: Subscriber[] = subscribers.map((s) => ({
    id: s.id,
    email: s.email,
    name: s.name,
    status: s.status,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The list</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Newsletter</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {rows.length} subscribers. Export any view as a CSV for your email platform.
        </p>
      </div>

      <NewsletterTable subscribers={rows} />
    </div>
  );
}
