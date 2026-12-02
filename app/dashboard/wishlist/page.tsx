import Link from "next/link";
import { Heart, ArrowUpRight, Compass } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserDashboardData } from "@/lib/queries";
import { DestinationCard } from "@/components/site/destination-card";
import { PackageCard } from "@/components/site/package-card";
import { WishlistButton } from "@/components/site/wishlist-button";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await requireUser();
  const { wishlist } = await getUserDashboardData(user.id);
  const destinations = wishlist.filter((w) => w.destination).map((w) => w.destination!);
  const packages = wishlist.filter((w) => w.package).map((w) => w.package!);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Saved for later</p>
          <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Your wishlist</h2>
          <p className="mt-1.5 text-[12px] text-ink/45">
            {wishlist.length} saved {wishlist.length === 1 ? "place" : "places"} — a quiet shortlist of
            where to go next.
          </p>
        </div>
        <Link href="/destinations" className="btn-outline shrink-0">
          Discover more
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-ink/15 bg-paper p-14 text-center">
          <Heart className="mx-auto h-6 w-6 text-gold" />
          <h3 className="mt-3 font-display text-[26px] text-ink">Nothing saved yet.</h3>
          <p className="mx-auto mt-2 max-w-sm text-[12px] text-ink/45">
            Tap the heart on any destination or journey and it will wait for you here.
          </p>
          <Link href="/destinations" className="btn-gold mt-5">
            Explore destinations
          </Link>
        </div>
      ) : null}

      {packages.length ? (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 text-gold" />
            <h3 className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink/45">
              Saved journeys · {packages.length}
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="relative">
                <PackageCard pkg={pkg} />
                <div className="absolute right-3 top-3 z-10">
                  <WishlistButton packageId={pkg.id} initialSaved variant="icon" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {destinations.length ? (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Heart className="h-3.5 w-3.5 text-gold" />
            <h3 className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink/45">
              Saved destinations · {destinations.length}
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {destinations.map((d) => (
              <div key={d.id} className="relative">
                <DestinationCard destination={d} className="h-[300px]" />
                <div className="absolute right-3 top-3 z-10">
                  <WishlistButton destinationId={d.id} initialSaved variant="icon" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex flex-col items-start justify-between gap-4 rounded-[4px] bg-pine p-6 text-cream sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-[23px]">Can&apos;t decide between them?</p>
          <p className="mt-1 text-[11.5px] text-cream/45">
            Send us your shortlist — we will tell you honestly which suits the season.
          </p>
        </div>
        <Link href="/contact" className="btn-gold shrink-0">
          Ask a designer <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
