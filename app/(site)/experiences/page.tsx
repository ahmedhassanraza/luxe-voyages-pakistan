import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Flame,
  Gem,
  Mountain,
  Palmtree,
  Ship,
  Sparkles,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { listPackages } from "@/lib/queries";
import { PackageCard } from "@/components/site/package-card";

export const metadata: Metadata = {
  title: "Experiences",
  description:
    "The ways we travel at Luxe Voyages — private expeditions, island sanctuaries, cultural immersions and tables worth crossing a country for.",
};

export const dynamic = "force-dynamic";

const experiences = [
  {
    n: "01",
    title: "Private expeditions",
    category: "Expedition",
    icon: Mountain,
    image: "/images/mountain-hike.jpg",
    tagline: "Where the map runs out",
    text: "Small parties, serious guides and the kind of access that takes years to earn. High passes, ice fields, and the quiet that follows a long day's walking.",
    places: "Patagonia · Iceland · Himalaya",
  },
  {
    n: "02",
    title: "Island sanctuaries",
    category: "Island escape",
    icon: Palmtree,
    image: "/images/maldives.jpg",
    tagline: "A slower kind of blue",
    text: "Overwater villas, reef-side dinners and nothing on the schedule. We choose islands for their house reefs and their silence, not their beach clubs.",
    places: "Maldives · Seychelles · Bali",
  },
  {
    n: "03",
    title: "Cultural immersion",
    category: "Cultural immersion",
    icon: Gem,
    image: "/images/kyoto.jpg",
    tagline: "Invited in, not shown around",
    text: "Tea with a Kyoto ceramicist, a private after-hours museum, a table in a family kitchen. The doors that open are the whole point.",
    places: "Japan · Morocco · Italy",
  },
  {
    n: "04",
    title: "Wildlife & wild places",
    category: "Wildlife safari",
    icon: Flame,
    image: "/images/safari.jpg",
    tagline: "In the company of giants",
    text: "Private conservancies, walking safaris and camps that leave the land better than they found it. Dawn drives, long lunches, no other vehicles.",
    places: "Serengeti · Botswana · Rwanda",
  },
  {
    n: "05",
    title: "Alpine retreats",
    category: "Alpine retreat",
    icon: Sparkles,
    image: "/images/alpine-ridge.jpg",
    tagline: "Thin air, clear mind",
    text: "Chalets with a view and a sauna, hikes graded to your appetite, and a guide who knows which ridge catches the last light.",
    places: "Swiss Alps · Dolomites · Norway",
  },
  {
    n: "06",
    title: "Tables & cellars",
    category: "City & desert",
    icon: UtensilsCrossed,
    image: "/images/venice.jpg",
    tagline: "Travel by appetite",
    text: "Market mornings with a chef, cellar tastings, and reservations we have held for a decade. Some journeys are best measured in courses.",
    places: "Piedmont · Provence · San Sebastián",
  },
];

const principles = [
  {
    title: "One designer, start to finish",
    text: "The person who answers your first note is the person on the other end of the phone at 2am in a different timezone.",
  },
  {
    title: "Small by design",
    text: "We take a limited number of journeys each season. It is the only way to keep the standard we promised ourselves in 2009.",
  },
  {
    title: "Composed, not booked",
    text: "Every itinerary starts from a blank page and a conversation. No packages assembled by a call centre, no filler afternoons.",
  },
  {
    title: "Access worth having",
    text: "Sixteen years of relationships — guides, chefs, conservationists, hoteliers — is the real inventory we bring.",
  },
];

export default async function ExperiencesPage() {
  const featured = await listPackages({ sort: "rating", limit: 3 });

  return (
    <>
      <PageHero
        image="/images/alpine-peak.jpg"
        eyebrow="The ways we travel"
        title={
          <>
            Six ways to
            <br />
            go <em className="italic text-gold-soft">properly</em> far.
          </>
        }
        description="Every journey we compose begins with a question — not where, but how. These are the modes we return to, refined over sixteen years and twelve thousand trips."
        crumbs={[{ href: "/experiences", label: "Experiences" }]}
        height="lg"
      />

      <section className="bg-cream py-14 sm:py-20">
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">
              <span className="h-px w-8 bg-gold/60" /> Choose a feeling
            </p>
            <h2 className="display-section mt-4 text-ink">
              Not a brochure of places — a <em className="italic text-forest">point of view</em>.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[13.5px] leading-[1.9] text-ink/55">
              The best journeys are built around how you like to spend a day, not a checklist of
              landmarks. Start with one of these, and we will shape it around you.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {experiences.map((exp, i) => (
              <Reveal key={exp.n} delay={i * 0.05}>
                <Link
                  href={`/packages?category=${encodeURIComponent(exp.category)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-line bg-paper transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-card"
                >
                  <div className="relative h-[230px] overflow-hidden">
                    <SmartImage
                      src={exp.image}
                      alt={exp.title}
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                    <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-ink/25 text-[10px] font-medium text-white/85 backdrop-blur">
                      {exp.n}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                      <div>
                        <p className="text-[8px] uppercase tracking-[0.24em] text-gold-soft">
                          {exp.tagline}
                        </p>
                        <h3 className="mt-1 font-display text-[24px] leading-tight text-white">
                          {exp.title}
                        </h3>
                      </div>
                      <exp.icon className="h-5 w-5 shrink-0 text-white/50" strokeWidth={1.3} />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="text-[11.5px] leading-relaxed text-ink/55">{exp.text}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-[8.5px] uppercase tracking-[0.16em] text-ink/35">
                        {exp.places}
                      </span>
                      <span className="flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-forest">
                        Explore <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-16 text-cream sm:py-24">
        <div className="absolute inset-0 opacity-20">
          <SmartImage src="/images/snow-night.jpg" alt="" sizes="100vw" className="object-cover" />
        </div>
        <div className="container-x relative">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow text-gold-soft">
                <span className="h-px w-8 bg-gold/60" /> The bespoke route
              </p>
              <h2 className="display-section mt-4 text-cream">
                Something that
                <br />
                doesn&apos;t <em className="italic text-gold-soft">exist</em> yet.
              </h2>
              <p className="mt-5 max-w-md text-[13.5px] leading-[1.9] text-cream/55">
                Perhaps it is a family reunion in a place none of you have been, a milestone
                birthday on a private island, or simply three weeks with no fixed plan. We build
                those too — usually the ones we remember longest.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/contact" className="btn-gold group">
                  Start a conversation
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 rounded-[2px] border border-white/25 px-6 py-3.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/80 transition hover:border-gold hover:text-gold-soft"
                >
                  Browse the collection
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2">
                {principles.map((p, i) => (
                  <Reveal key={p.title} delay={i * 0.06}>
                    <div className="h-full rounded-[3px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
                      <p className="font-display text-[13px] italic text-gold">0{i + 1}</p>
                      <h3 className="mt-2 font-display text-[20px] leading-snug text-cream">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-cream/45">{p.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 sm:py-20">
        <div className="container-x">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Signature journeys"
              title={
                <>
                  A few we are <em className="italic text-forest">proud</em> of.
                </>
              }
              description="Each of these can be taken as it is, or used as a starting point. Most of our guests do a little of both."
            />
            <Link
              href="/packages"
              className="flex shrink-0 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-forest"
            >
              All journeys <ArrowRight className="h-3 w-3" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Users, label: "Private groups", value: "2–12 guests" },
              { icon: Compass, label: "Guided throughout", value: "Local experts" },
              { icon: Ship, label: "Every transfer", value: "Arranged for you" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-[3px] border border-line bg-paper px-4 py-3.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-forest">
                  <item.icon className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-[8px] uppercase tracking-[0.18em] text-ink/35">{item.label}</p>
                  <p className="text-[11.5px] font-medium text-ink">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand py-14 sm:py-16">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[4px] bg-forest p-7 text-cream sm:flex-row sm:items-center sm:p-9">
            <div className="max-w-xl">
              <p className="text-[8.5px] uppercase tracking-[0.24em] text-gold-soft">
                The first conversation is on us
              </p>
              <h3 className="mt-2 font-display text-[28px] leading-snug sm:text-[32px]">
                Tell us the feeling you are after. We will come back with three ideas.
              </h3>
            </div>
            <Link href="/contact" className="btn-gold group shrink-0">
              Speak to a designer
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
