import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Compass,
  Heart,
  MapPin,
  Sparkles,
  Wallet,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserDashboardData, getFeaturedPackages } from "@/lib/queries";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PackageCard } from "@/components/site/package-card";
import { SmartImage } from "@/components/ui/smart-image";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverview({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const data = await getUserDashboardData(user.id);
  const recommendations = await getFeaturedPackages(3);

  const upcoming = data.bookings
    .filter((b) => ["PENDING", "CONFIRMED"].includes(b.status) && new Date(b.travelDate) >= new Date())
    .sort((a, b) => new Date(a.travelDate).getTime() - new Date(b.travelDate).getTime());
  const next = upcoming[0];
  const daysUntil = next
    ? Math.max(0, Math.ceil((new Date(next.travelDate).getTime() - Date.now()) / 86_400_000))
    : null;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      {denied ? (
        <div className="rounded-[3px] border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] text-amber-800">
          That area is reserved for the Luxe Voyages team. Welcome back to your guest atelier.
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Your atelier</p>
          <h2 className="mt-2 font-display text-[34px] leading-[1.05] text-ink sm:text-[40px]">
            {greeting}, {user.name.split(" ")[0]}.
          </h2>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-ink/45">
            {next
              ? `Your next journey begins in ${daysUntil} ${daysUntil === 1 ? "day" : "days"} — everything is in hand.`
              : "Your next great journey is waiting to be imagined. Shall we begin?"}
          </p>
        </div>
        <Link href="/packages" className="btn-dark group shrink-0">
          Plan a journey
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Upcoming journeys"
          value={data.stats.upcoming}
          caption={next ? `Next · ${formatDate(next.travelDate)}` : "Nothing booked yet"}
          icon={Compass}
          href="/dashboard/bookings?status=upcoming"
          accent
        />
        <StatCard
          label="Journeys completed"
          value={data.stats.completed}
          caption="Stories worth retelling"
          icon={CheckCircle2}
          href="/dashboard/bookings?status=completed"
        />
        <StatCard
          label="Invested in travel"
          value={formatCurrency(data.stats.totalSpent)}
          caption="Across all confirmed journeys"
          icon={Wallet}
          href="/dashboard/payments"
        />
        <StatCard
          label="Saved for later"
          value={data.stats.wishlist}
          caption="Places and journeys"
          icon={Heart}
          href="/dashboard/wishlist"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {next ? (
            <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
              <div className="relative h-[300px] sm:h-[320px]">
                <SmartImage
                  src={next.package.image}
                  alt={next.package.title}
                  sizes="(max-width: 1280px) 100vw, 66vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                  <span className="rounded-full border border-white/25 bg-ink/25 px-3 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur">
                    Next departure · {daysUntil} days
                  </span>
                  <Badge status={next.status} />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-[8.5px] uppercase tracking-[0.24em] text-gold-soft">
                    {next.package.destination.country} · {next.package.destination.region}
                  </p>
                  <h3 className="mt-1.5 font-display text-[30px] leading-tight text-white sm:text-[36px]">
                    {next.package.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] text-white/65">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3 w-3 text-gold" /> {formatDate(next.travelDate)} —{" "}
                      {formatDate(next.returnDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-gold" /> {next.package.destination.name}
                    </span>
                    <span>{next.travelers} travellers · {next.reference}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand font-display text-[11px] text-forest">
                    CM
                  </span>
                  <div>
                    <p className="text-[10.5px] font-medium text-ink">Camille Moreau · your designer</p>
                    <p className="text-[9.5px] text-ink/40">Usually replies within a few hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/bookings/${next.id}`} className="btn-outline btn-sm">
                    Journey details
                  </Link>
                  <Link href="/dashboard/support" className="btn-gold btn-sm">
                    Message Camille
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[4px] border border-dashed border-ink/15 bg-paper p-8 text-center">
              <Compass className="mx-auto h-6 w-6 text-gold" />
              <h3 className="mt-3 font-display text-[26px] text-ink">Nothing on the horizon — yet.</h3>
              <p className="mx-auto mt-2 max-w-sm text-[12px] text-ink/45">
                Browse our signature journeys or tell us what you have in mind. We will take it from
                there.
              </p>
              <Link href="/packages" className="btn-dark mt-5">
                Explore journeys
              </Link>
            </div>
          )}

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper">
            <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
              <div>
                <h3 className="font-display text-[22px] text-ink">Recent bookings</h3>
                <p className="text-[9.5px] uppercase tracking-[0.16em] text-ink/35">
                  Every journey, in one place
                </p>
              </div>
              <Link href="/dashboard/bookings" className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
                All bookings <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-ink/[0.06]">
              {data.bookings.slice(0, 4).map((b) => (
                <Link
                  key={b.id}
                  href={`/dashboard/bookings/${b.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-sand/40"
                >
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[2px]">
                    <SmartImage src={b.package.image} alt={b.package.title} sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-ink">{b.package.title}</p>
                    <p className="text-[9.5px] uppercase tracking-[0.12em] text-ink/35">
                      {b.reference} · {formatDate(b.travelDate)} · {b.travelers} travellers
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-[12px] font-medium text-ink">{formatCurrency(b.totalAmount)}</p>
                    <Badge status={b.status} className="mt-1" />
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-ink/25" />
                </Link>
              ))}
              {data.bookings.length === 0 ? (
                <p className="px-5 py-8 text-center text-[12px] text-ink/40">
                  Your first booking will appear here.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper">
            <div className="flex items-center justify-between border-b border-ink/[0.06] px-5 py-4">
              <h3 className="flex items-center gap-2 font-display text-[20px] text-ink">
                <Bell className="h-4 w-4 text-gold" /> Notifications
              </h3>
              {data.stats.unread > 0 ? (
                <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-forest">
                  {data.stats.unread} new
                </span>
              ) : null}
            </div>
            <div className="divide-y divide-ink/[0.06]">
              {data.notifications.slice(0, 4).map((n) => (
                <Link key={n.id} href={n.link ?? "/dashboard/notifications"} className="block px-5 py-3.5 transition hover:bg-sand/40">
                  <div className="flex items-start gap-2.5">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-ink/15" : "bg-gold"}`} />
                    <div>
                      <p className="text-[11.5px] font-medium leading-snug text-ink">{n.title}</p>
                      <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-ink/45">{n.message}</p>
                      <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.14em] text-ink/30">
                        {formatDate(n.createdAt)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
              {data.notifications.length === 0 ? (
                <p className="px-5 py-8 text-center text-[11.5px] text-ink/40">All quiet for now.</p>
              ) : null}
            </div>
            <Link href="/dashboard/notifications" className="block border-t border-ink/[0.06] px-5 py-3 text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
              View all
            </Link>
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[20px] text-ink">Your travel profile</h3>
              <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-forest">
                Voyager
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest font-display text-[15px] text-cream">
                {initials(user.name)}
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">{user.name}</p>
                <p className="text-[10px] text-ink/40">Member since {formatDate(user.createdAt, { month: "long", year: "numeric" })}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-ink/[0.06] pt-3 text-[10.5px]">
              <p className="flex items-center justify-between text-ink/45">
                <span>Journeys taken</span> <span className="font-medium text-ink">{data.stats.completed}</span>
              </p>
              <p className="flex items-center justify-between text-ink/45">
                <span>Saved places</span> <span className="font-medium text-ink">{data.stats.wishlist}</span>
              </p>
              <p className="flex items-center justify-between text-ink/45">
                <span>Next tier</span> <span className="font-medium text-forest">2 journeys away</span>
              </p>
            </div>
            <Link href="/dashboard/profile" className="mt-4 flex items-center justify-center gap-1.5 rounded-[3px] border border-ink/10 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/60 transition hover:border-gold hover:text-ink">
              Manage profile
            </Link>
          </div>

          <div className="rounded-[4px] bg-pine p-5 text-cream">
            <Sparkles className="h-4 w-4 text-gold" />
            <p className="mt-2 font-display text-[21px] leading-snug">Have a journey in mind?</p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-cream/45">
              Tell us the feeling you are after — we will come back with three ideas.
            </p>
            <Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
              Speak to a designer <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Inspired by you</p>
            <h3 className="mt-1 font-display text-[26px] text-ink">Journeys you may love</h3>
          </div>
          <Link href="/packages" className="text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
            All journeys
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recommendations.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </div>
    </div>
  );
}
