import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, ShieldCheck, Sparkles, Star, Users } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { PackageCard } from "@/components/site/package-card";
import { PackageFilters } from "@/components/site/filters";
import { Reveal } from "@/components/ui/reveal";
import { getFilterOptions, listPackages } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tour Packages",
  description:
    "Privately guided luxury journeys — safaris, island retreats, cultural immersions and alpine escapes.",
};

export const dynamic = "force-dynamic";

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    destination?: string;
    category?: string;
    sort?: string;
    month?: string;
    travelers?: string;
  }>;
}) {
  const sp = await searchParams;
  const [packages, options] = await Promise.all([listPackages(sp), getFilterOptions()]);
  const monthLabel = sp.month
    ? new Date(`${sp.month}-01T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  return (
    <>
      <PageHero
        image="/images/alpine-peak.jpg"
        eyebrow="The journeys"
        title={
          <>
            Itineraries worth
            <br />
            <em className="italic text-gold-soft">clearing your diary</em> for.
          </>
        }
        description="Small groups, private guides and a designer on call from first sketch to final transfer. Every journey below can be tailored to you."
        crumbs={[{ href: "/packages", label: "Tour Packages" }]}
        height="lg"
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-white/15 pt-5 text-[9px] uppercase tracking-[0.18em] text-white/50">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Fully protected
          </span>
          <span className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-gold" /> Max 12 travellers
          </span>
          <span className="flex items-center gap-2">
            <HeartHandshake className="h-3.5 w-3.5 text-gold" /> Flexible changes
          </span>
        </div>
      </PageHero>

      <section className="relative z-20 -mt-8 pb-16 sm:pb-20">
        <div className="container-x">
          <Reveal>
            <PackageFilters destinations={options.destinations} categories={options.categories} />
          </Reveal>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-ink/40">
              {packages.length} {packages.length === 1 ? "journey" : "journeys"}
              {sp.q ? ` for “${sp.q}”` : ""}
              {monthLabel ? ` · departing ${monthLabel}` : ""}
              {sp.travelers ? ` · ${sp.travelers} travellers` : ""}
            </p>
            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/30">
              <Sparkles className="h-3 w-3 text-gold" /> Every price includes a dedicated designer
            </div>
          </div>

          {packages.length === 0 ? (
            <div className="mt-8 rounded-[4px] border border-dashed border-line bg-paper px-6 py-20 text-center">
              <Compass className="mx-auto h-6 w-6 text-gold" />
              <h2 className="mt-4 font-display text-3xl">Nothing matches — yet.</h2>
              <p className="mx-auto mt-2 max-w-md text-[13px] text-ink/50">
                Our designers build private itineraries every week. Tell us the dates and we will
                come back with something better than a filter can find.
              </p>
              <Link href="/contact" className="btn-dark mt-6">
                Design a journey with us
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, i) => (
                <Reveal key={pkg.id} delay={(i % 3) * 0.05}>
                  <PackageCard pkg={pkg} />
                </Reveal>
              ))}
            </div>
          )}

          <div className="mt-14 grid gap-6 rounded-[4px] border border-line bg-paper p-7 sm:grid-cols-3 sm:p-9">
            {[
              {
                icon: Compass,
                title: "Tailored, not fixed",
                text: "Every itinerary on this page can be reshaped around your dates, pace and interests.",
              },
              {
                icon: ShieldCheck,
                title: "Book with confidence",
                text: "Flexible changes up to 30 days before departure, and a real person on call 24/7.",
              },
              {
                icon: Star,
                title: "4.9 average rating",
                text: "From 2,400 verified guest reviews across our journeys and destinations.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <item.icon className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.4} />
                <div>
                  <h3 className="font-display text-[19px] text-ink">{item.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink/45">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
