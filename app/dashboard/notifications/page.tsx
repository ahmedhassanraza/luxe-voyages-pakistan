import Link from "next/link";
import { Bell, CalendarRange, CreditCard, Sparkles, ArrowUpRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MarkAllRead } from "@/components/dashboard/mark-all-read";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const icons: Record<string, typeof Bell> = {
  BOOKING: CalendarRange,
  PAYMENT: CreditCard,
  PROMO: Sparkles,
  INFO: Bell,
};

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Stay in the loop</p>
          <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Notifications</h2>
          <p className="mt-1.5 text-[12px] text-ink/45">
            {unread ? `${unread} unread ${unread === 1 ? "note" : "notes"}.` : "You are all caught up."}
          </p>
        </div>
        {unread > 0 ? <MarkAllRead /> : null}
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        {notifications.length === 0 ? (
          <div className="p-14 text-center">
            <Bell className="mx-auto h-6 w-6 text-gold" />
            <p className="mt-3 font-display text-[24px] text-ink">Nothing to report.</p>
            <p className="mt-1 text-[11.5px] text-ink/40">We only write when it matters.</p>
          </div>
        ) : (
          <div className="divide-y divide-ink/[0.06]">
            {notifications.map((n) => {
              const Icon = icons[n.type] ?? Bell;
              return (
                <Link
                  key={n.id}
                  href={n.link ?? "/dashboard"}
                  className={`flex items-start gap-4 p-5 transition hover:bg-sand/40 ${
                    n.read ? "" : "bg-gold/[0.04]"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      n.read ? "bg-sand text-ink/40" : "bg-gold/15 text-forest"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[12.5px] font-medium text-ink">{n.title}</p>
                      <span className="shrink-0 text-[8.5px] uppercase tracking-[0.14em] text-ink/30">
                        {formatDate(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink/50">{n.message}</p>
                    {!n.read ? (
                      <span className="mt-2 inline-flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-gold">
                        New <span className="h-1 w-1 rounded-full bg-gold" />
                      </span>
                    ) : null}
                  </div>
                  <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink/20" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
