import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Globe2,
  Languages,
  MapPin,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PackageCard } from "@/components/site/package-card";
import { DestinationCard } from "@/components/site/destination-card";
import { WishlistButton } from "@/components/site/wishlist-button";
import { Reveal } from "@/components/ui/reveal";
import { getDestinationBySlug, getRelatedDestinations } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseList } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return { title: "Destination not found" };
  return {
    title: `${destination.name}, ${destination.country}`,
    description: destination.description,
    openGraph: { images: [destination.image] },
  };
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination || !destination.published) notFound();

  const [related, user] = await Promise.all([
    getRelatedDestinations(destination.slug, destination.region, 3),
    getCurrentUser(),
  ]);

  const saved = user
    ? Boolean(
        await prisma.wishlist.findFirst({
          where: { userId: user.id, destinationId: destination.id },
          select: { id: true },
        })
      )
    : false;

  const gallery = parseList(destination.gallery);
  const highlights = parseList(destination.highlights);

  return (
    <>
      <PageHero
        image={destination.heroImage}
        eyebrow={`${destination.region} · ${destination.category}`}
        title={
          <>
            {destination.name}
            <span className="text-gold">.</span>
          </>
        }
        description={destination.tagline}
        crumbs={[
          { href: "/destinations", label: "Destinations" },
          { href: `/destinations/${destination.slug}`, label: destination.name },
        ]}
        height="lg"
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 pt-5 text-[10px] uppercase tracking-[0.16em] text-white/55">
          <span className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-gold" /> {destination.country}
          </span>
          <span className="flex items-center gap-2">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {destination.rating.toFixed(1)} guest rating
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 text-gold" /> {destination.bestTimeToVisit}
          </span>
          <span className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-gold" /> {destination.packages.length} journeys
          </span>
        </div>
      </PageHero>

      <section className="bg-cream py-14 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" /> The place
              </p>
              <h2 className="display-section mt-4 text-ink">
                Why we love <em className="italic text-forest">{destination.name}</em>
              </h2>
              <p className="mt-6 text-[15px] leading-[1.95] text-ink/65">{destination.longDescription}</p>
              <p className="mt-4 text-[15px] leading-[1.95] text-ink/65">{destination.description}</p>
            </Reveal>

            {highlights.length ? (
              <Reveal className="mt-10">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/45">
                  A few things we arrange
                </h3>
                <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {highlights.map((h) => (
                    <div key={h} className="flex items-start gap-3 border-b border-line/70 py-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                      <p className="text-[12.5px] leading-relaxed text-ink/65">{h}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            ) : null}

            {gallery.length ? (
              <Reveal className="mt-12">
                <div className="mb-4 flex items-end justify-between">
                  <h3 className="font-display text-[26px] text-ink">A look around</h3>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-ink/35">Select to enlarge</span>
                </div>
                <GalleryGrid images={gallery} title={destination.name} />
              </Reveal>
            ) : null}

            <div className="mt-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">
                    <span className="h-px w-8 bg-gold/60" /> Journeys here
                  </p>
                  <h2 className="display-section mt-3 text-ink">Ways to experience {destination.name}</h2>
                </div>
                <Link
                  href={`/packages?destination=${destination.slug}`}
                  className="group inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60 transition hover:border-gold hover:text-ink"
                >
                  All journeys <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {destination.packages.length ? (
                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  {destination.packages.slice(0, 4).map((pkg) => (
                    <PackageCard key={pkg.id} pkg={pkg} />
                  ))}
                </div>
              ) : (
                <p className="mt-6 rounded-[3px] border border-dashed border-line bg-paper p-6 text-[13px] text-ink/50">
                  We design private journeys here on request.{" "}
                  <Link href="/contact" className="text-gold underline">
                    Tell us your dates
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-[4px] border border-line bg-paper p-6 shadow-soft">
                <p className="text-[9px] uppercase tracking-[0.22em] text-gold">At a glance</p>
                <h3 className="mt-2 font-display text-[28px] leading-tight text-ink">
                  {destination.name}
                </h3>
                <dl className="mt-5 space-y-3 border-t border-line pt-5 text-[12px]">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink/45">
                      <Globe2 className="h-3.5 w-3.5" /> Region
                    </dt>
                    <dd className="text-right font-medium text-ink">{destination.region}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink/45">
                      <CalendarDays className="h-3.5 w-3.5" /> Best time
                    </dt>
                    <dd className="text-right font-medium text-ink">{destination.bestTimeToVisit}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink/45">
                      <Languages className="h-3.5 w-3.5" /> Language
                    </dt>
                    <dd className="text-right font-medium text-ink">{destination.language}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink/45">
                      <Wallet className="h-3.5 w-3.5" /> Currency
                    </dt>
                    <dd className="text-right font-medium text-ink">{destination.currency}</dd>
                  </div>
                </dl>
                <Link href="/contact" className="btn-gold mt-6 w-full group">
                  Plan a private journey
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
                <div className="mt-3">
                  <WishlistButton destinationId={destination.id} initialSaved={saved} />
                </div>
              </div>

              <div className="rounded-[4px] bg-pine p-6 text-cream">
                <p className="font-display text-[22px] leading-snug">
                  “Every good journey begins with a conversation.”
                </p>
                <p className="mt-3 text-[11.5px] leading-relaxed text-cream/50">
                  Our designers have travelled every route we sell. Ask us anything — the best
                  month, the quietest hotel, the table worth booking ahead.
                </p>
                <a
                  href="mailto:concierge@luxevoyages.com"
                  className="mt-4 inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.2em] text-gold"
                >
                  concierge@luxevoyages.com <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length ? (
        <section className="border-t border-line bg-paper py-16">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <h2 className="display-section text-ink">
                Also in <em className="italic text-forest">{destination.region}</em>
              </h2>
              <Link href="/destinations" className="hidden text-[10px] uppercase tracking-[0.18em] text-ink/45 hover:text-ink sm:block">
                All destinations
              </Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {related.map((d) => (
                <DestinationCard key={d.id} destination={d} className="h-[300px]" />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
