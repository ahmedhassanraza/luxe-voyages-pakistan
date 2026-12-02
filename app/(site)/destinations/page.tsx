import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Globe2, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { DestinationCard } from "@/components/site/destination-card";
import { DestinationFilters } from "@/components/site/filters";
import { Reveal } from "@/components/ui/reveal";
import { listDestinations, getFilterOptions } from "@/lib/queries";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Explore our curated destinations across six continents — from the Aegean to the Serengeti.",
};

export const dynamic = "force-dynamic";

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; region?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const [destinations, options, counts] = await Promise.all([
    listDestinations(sp),
    getFilterOptions(),
    prisma.destination.count({ where: { published: true } }),
  ]);

  const [lead, second, ...rest] = destinations;

  return (
    <>
      <PageHero
        image="/images/alpine-ridge.jpg"
        eyebrow="The collection"
        title={
          <>
            Where would you like
            <br />
            to <em className="italic text-gold-soft">wake up</em>?
          </>
        }
        description="Twelve places we know intimately — chosen for their beauty, their character and the people who make them worth the journey."
        crumbs={[{ href: "/destinations", label: "Destinations" }]}
        height="lg"
      />

      <section className="relative z-20 -mt-8 pb-16 sm:pb-20">
        <div className="container-x">
          <Reveal>
            <DestinationFilters regions={options.regions} categories={options.categories} />
          </Reveal>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-ink/40">
              {destinations.length} {destinations.length === 1 ? "destination" : "destinations"}
              {sp.q ? ` matching “${sp.q}”` : ""}
            </p>
            <div className="flex items-center gap-5 text-[9px] uppercase tracking-[0.16em] text-ink/30">
              <span className="flex items-center gap-1.5">
                <Globe2 className="h-3 w-3 text-gold" /> Six continents
              </span>
              <span className="flex items-center gap-1.5">
                <Compass className="h-3 w-3 text-gold" /> Privately guided
              </span>
            </div>
          </div>

          {destinations.length === 0 ? (
            <div className="mt-8 rounded-[4px] border border-dashed border-line bg-paper px-6 py-20 text-center">
              <Sparkles className="mx-auto h-6 w-6 text-gold" />
              <h2 className="mt-4 font-display text-3xl">No places match that search.</h2>
              <p className="mx-auto mt-2 max-w-md text-[13px] text-ink/50">
                Try a broader region, or tell us what you have in mind and we will design something
                from scratch.
              </p>
              <Link href="/contact" className="btn-dark mt-6">
                Speak to a designer
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[lead, second].filter(Boolean).map((d, i) => (
                  <Reveal key={d!.id} delay={i * 0.06}>
                    <DestinationCard destination={d!} large className="h-[360px] sm:h-[440px]" priority={i === 0} />
                  </Reveal>
                ))}
              </div>

              {rest.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((d, i) => (
                    <Reveal key={d.id} delay={(i % 3) * 0.05}>
                      <DestinationCard destination={d} className="h-[340px]" />
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </>
          )}

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[4px] bg-pine p-8 text-cream sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="eyebrow text-gold-soft">
                <span className="h-px w-8 bg-gold/60" /> Not sure where?
              </p>
              <h2 className="mt-3 font-display text-[30px] leading-tight sm:text-[36px]">
                Tell us how you like to travel.
              </h2>
              <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-cream/50">
                A fifteen-minute conversation is usually enough for us to suggest three places you
                had not considered.
              </p>
            </div>
            <Link href="/contact" className="btn-gold shrink-0 group">
              Start a conversation
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
