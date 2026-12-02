import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { ItineraryAccordion } from "@/components/site/itinerary-accordion";
import { PackageCard } from "@/components/site/package-card";
import { WishlistButton } from "@/components/site/wishlist-button";
import { ReviewForm } from "@/components/site/review-form";
import { Reveal } from "@/components/ui/reveal";
import { getPackageBySlug, getRelatedPackages } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, initials, parseList } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return { title: "Journey not found" };
  return {
    title: pkg.title,
    description: pkg.summary,
    openGraph: { images: [pkg.image] },
  };
}

export default async function PackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg || pkg.status !== "ACTIVE") notFound();

  const [related, user] = await Promise.all([
    getRelatedPackages(pkg.slug, pkg.destinationId, 3),
    getCurrentUser(),
  ]);

  const [saved, existingReview] = user
    ? await Promise.all([
        prisma.wishlist.findFirst({
          where: { userId: user.id, packageId: pkg.id },
          select: { id: true },
        }),
        prisma.review.findUnique({
          where: { userId_packageId: { userId: user.id, packageId: pkg.id } },
          select: { id: true },
        }),
      ])
    : [null, null];

  const included = parseList(pkg.included);
  const excluded = parseList(pkg.excluded);
  const highlights = parseList(pkg.highlights);
  const dates = parseList(pkg.availableDates).sort();
  const gallery = [pkg.image, ...pkg.images.map((i) => i.url), ...parseList(pkg.gallery)];

  return (
    <>
      <PageHero
        image={pkg.image}
        eyebrow={`${pkg.category} · ${pkg.style}`}
        title={pkg.title}
        description={pkg.summary}
        crumbs={[
          { href: "/packages", label: "Journeys" },
          { href: `/destinations/${pkg.destination.slug}`, label: pkg.destination.name },
          { href: `/packages/${pkg.slug}`, label: pkg.title },
        ]}
        height="lg"
      >
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-white/15 pt-5 text-[10px] uppercase tracking-[0.16em] text-white/55">
          <span className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-gold" /> {pkg.destination.name}, {pkg.destination.country}
          </span>
          <span className="flex items-center gap-2">
            <Clock3 className="h-3.5 w-3.5 text-gold" /> {pkg.durationDays} days · {pkg.durationNights} nights
          </span>
          <span className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-gold" /> Up to {pkg.maxTravelers} guests
          </span>
          <span className="flex items-center gap-2">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {pkg.rating.toFixed(1)} ({pkg.reviewCount} reviews)
          </span>
        </div>
      </PageHero>

      <section className="bg-cream py-12 sm:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">
                    <span className="h-px w-8 bg-gold/60" /> The journey
                  </p>
                  <h2 className="display-section mt-3 text-ink">
                    {pkg.durationDays} days, <em className="italic text-forest">beautifully arranged</em>.
                  </h2>
                </div>
                <WishlistButton packageId={pkg.id} initialSaved={Boolean(saved)} />
              </div>
              <p className="mt-6 text-[15px] leading-[1.95] text-ink/65">{pkg.description}</p>
              {highlights.length ? (
                <div className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5 py-1.5">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                      <span className="text-[12.5px] text-ink/65">{h}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </Reveal>

            <Reveal className="mt-10">
              <GalleryGrid images={gallery} title={pkg.title} />
            </Reveal>

            <Reveal className="mt-14">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">
                    <span className="h-px w-8 bg-gold/60" /> Day by day
                  </p>
                  <h2 className="display-section mt-3 text-ink">The itinerary</h2>
                </div>
                <span className="hidden text-[9px] uppercase tracking-[0.18em] text-ink/35 sm:block">
                  Deliberately unhurried
                </span>
              </div>
              <div className="mt-7">
                <ItineraryAccordion days={pkg.itinerary} />
              </div>
            </Reveal>

            <div className="mt-14 grid gap-10 sm:grid-cols-2">
              <Reveal>
                <h3 className="font-display text-[25px] text-ink">What&apos;s included</h3>
                <ul className="mt-4 space-y-2.5">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-ink/60">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.06}>
                <h3 className="font-display text-[25px] text-ink">Not included</h3>
                <ul className="mt-4 space-y-2.5">
                  {excluded.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-ink/50">
                      <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/25" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <Reveal className="mt-12">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[4px] border border-line bg-paper p-5">
                  <BedDouble className="h-5 w-5 text-gold" strokeWidth={1.4} />
                  <p className="mt-3 text-[9px] uppercase tracking-[0.2em] text-ink/40">Accommodation</p>
                  <p className="mt-1 font-display text-[20px] leading-snug text-ink">{pkg.accommodation}</p>
                </div>
                <div className="rounded-[4px] border border-line bg-paper p-5">
                  <Plane className="h-5 w-5 text-gold" strokeWidth={1.4} />
                  <p className="mt-3 text-[9px] uppercase tracking-[0.2em] text-ink/40">Arrive into</p>
                  <p className="mt-1 font-display text-[20px] leading-snug text-ink">{pkg.departureCity}</p>
                </div>
              </div>
            </Reveal>

            <Reveal className="mt-12">
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" /> Departures
              </p>
              <h2 className="display-section mt-3 text-ink">Available dates</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {dates.map((d, i) => (
                  <div
                    key={d}
                    className="flex items-center justify-between rounded-[3px] border border-line bg-paper px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarDays className="h-4 w-4 text-gold" />
                      <div>
                        <p className="text-[12.5px] font-medium text-ink">{formatDate(d)}</p>
                        <p className="text-[9.5px] uppercase tracking-[0.14em] text-ink/35">
                          {i === 0 ? "Next departure · limited" : `${pkg.durationDays} days`}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/book/${pkg.slug}?date=${d}`}
                      className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-forest transition hover:text-gold"
                    >
                      Select
                    </Link>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-ink/40">
                Dates don&apos;t suit? We can usually arrange a private departure on your preferred
                dates — <Link href="/contact" className="text-gold underline">ask us</Link>.
              </p>
            </Reveal>

            <Reveal className="mt-14">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">
                    <span className="h-px w-8 bg-gold/60" /> Guest letters
                  </p>
                  <h2 className="display-section mt-3 text-ink">
                    {pkg.rating.toFixed(1)} out of 5
                  </h2>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < Math.round(pkg.rating) ? "fill-gold text-gold" : "text-ink/15"}`}
                    />
                  ))}
                  <span className="ml-2 text-[11px] text-ink/45">{pkg.reviewCount} reviews</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {pkg.reviews.map((review) => (
                  <div key={review.id} className="rounded-[4px] border border-line bg-paper p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest font-display text-[12px] text-cream">
                          {initials(review.user.name)}
                        </span>
                        <div>
                          <p className="text-[12px] font-medium text-ink">{review.user.name}</p>
                          <p className="text-[9.5px] uppercase tracking-[0.14em] text-ink/35">
                            {review.user.country ?? "Verified guest"} · {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-gold text-gold" />
                        ))}
                      </div>
                    </div>
                    {review.title ? (
                      <p className="mt-3 font-display text-[19px] text-ink">{review.title}</p>
                    ) : null}
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/60">{review.comment}</p>
                  </div>
                ))}
                {pkg.reviews.length === 0 ? (
                  <p className="rounded-[3px] border border-dashed border-line bg-paper p-6 text-[12.5px] text-ink/45">
                    No reviews yet — be the first to travel and tell us about it.
                  </p>
                ) : null}
              </div>

              <div className="mt-6">
                {!user ? (
                  <div className="rounded-[4px] border border-line bg-paper p-6 text-center">
                    <p className="text-[12.5px] text-ink/55">
                      <Link href="/login" className="font-medium text-forest underline">
                        Sign in
                      </Link>{" "}
                      to leave a review about your journey.
                    </p>
                  </div>
                ) : existingReview ? (
                  <p className="rounded-[3px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-[12px] text-emerald-700">
                    Thank you — you have already reviewed this journey.
                  </p>
                ) : (
                  <ReviewForm packageId={pkg.id} />
                )}
              </div>
            </Reveal>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <div className="overflow-hidden rounded-[4px] border border-line bg-paper shadow-soft">
                <div className="border-b border-line p-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-ink/40">From, per person</p>
                      <p className="mt-1 font-display text-[38px] leading-none text-ink">
                        {formatCurrency(pkg.price, pkg.currency)}
                      </p>
                    </div>
                    {pkg.oldPrice ? (
                      <div className="text-right">
                        <p className="text-[11px] text-ink/30 line-through">
                          {formatCurrency(pkg.oldPrice, pkg.currency)}
                        </p>
                        <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-clay">
                          Save {formatCurrency(pkg.oldPrice - pkg.price)}
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-4 space-y-2 border-t border-line pt-4 text-[11.5px] text-ink/50">
                    <p className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Clock3 className="h-3.5 w-3.5" /> Duration
                      </span>
                      <span className="font-medium text-ink">
                        {pkg.durationDays} days / {pkg.durationNights} nights
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <CalendarDays className="h-3.5 w-3.5" /> Next departure
                      </span>
                      <span className="font-medium text-ink">{dates[0] ? formatDate(dates[0]) : "On request"}</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5" /> Group size
                      </span>
                      <span className="font-medium text-ink">Max {pkg.maxTravelers}</span>
                    </p>
                  </div>
                  <Link href={`/book/${pkg.slug}${dates[0] ? `?date=${dates[0]}` : ""}`} className="btn-gold mt-5 w-full group">
                    Reserve this journey
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[9.5px] text-ink/35">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" /> No payment today · flexible changes
                  </p>
                </div>
                <div className="bg-sand/60 px-6 py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ink/40">Prefer to talk it through?</p>
                  <a
                    href="tel:+14155550148"
                    className="mt-1.5 flex items-center justify-between text-[12px] font-medium text-ink transition hover:text-forest"
                  >
                    +1 (415) 555-0148
                    <ArrowRight className="h-3.5 w-3.5 text-gold" />
                  </a>
                  <a
                    href="mailto:concierge@luxevoyages.com"
                    className="mt-2 flex items-center justify-between text-[11px] text-ink/50 transition hover:text-ink"
                  >
                    concierge@luxevoyages.com
                    <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="rounded-[4px] border border-gold/30 bg-gold/[0.07] p-5">
                <p className="font-display text-[19px] leading-snug text-ink">
                  Travelling for a special occasion?
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink/50">
                  Tell us — we will arrange the flowers, the table, the surprise. It is the part we
                  enjoy most.
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-forest"
                >
                  Tell us more <ArrowRight className="h-3 w-3" />
                </Link>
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
                More in <em className="italic text-forest">{pkg.destination.name}</em>
              </h2>
              <Link href="/packages" className="hidden text-[10px] uppercase tracking-[0.18em] text-ink/45 hover:text-ink sm:block">
                All journeys
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
