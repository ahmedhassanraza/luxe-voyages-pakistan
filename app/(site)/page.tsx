import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Gem,
  ShieldCheck,
  Headphones,
  Star,
  Play,
  Clock,
  MapPin,
  Quote,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import { HeroSearch } from "@/components/site/hero-search";
import { DestinationCard } from "@/components/site/destination-card";
import { PackageCard } from "@/components/site/package-card";
import { ParallaxImage } from "@/components/site/parallax-image";
import { TestimonialCarousel } from "@/components/site/testimonial-carousel";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Reveal, StaggerGroup, StaggerItem, SplitWords } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { SectionHeading } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { motion } from "motion/react";
import {
  getActiveOffers,
  getFeaturedDestinations,
  getFeaturedPackages,
  getTestimonials,
} from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const experiences = [
  {
    title: "Private chalets & alpine solitude",
    description: "Ski-in hideaways, wood fires and a private guide who knows every untracked line.",
    href: "/packages?category=Alpine",
    image: "/images/snow-night.jpg",
  },
  {
    title: "Cultural immersions",
    description: "Tea with a Kyoto ceramicist, after-hours museum doors, lessons in patience and craft.",
    href: "/packages?category=Cultural",
    image: "/images/kyoto.jpg",
  },
  {
    title: "Expedition voyages",
    description: "Small-ship crossings and desert camps at the edge of the map, comfort never far behind.",
    href: "/packages?category=Expedition",
    image: "/images/iceland.jpg",
  },
];

const journal = [
  {
    category: "Field notes",
    title: "The quiet season: why November is the Aegean's best-kept secret",
    excerpt: "Empty calderas, warm water and tavernas that finally have time to talk.",
    image: "/images/santorini.jpg",
    read: "6 min",
  },
  {
    category: "Design",
    title: "Inside the ryokan revival — where centuries meet modern restraint",
    excerpt: "A new generation of innkeepers is rethinking the art of Japanese hospitality.",
    image: "/images/bali.jpg",
    read: "8 min",
  },
  {
    category: "Itineraries",
    title: "Seven days in the Serengeti, timed to the great migration",
    excerpt: "How our designers read the season, the rains and the herds to plan the perfect week.",
    image: "/images/safari.jpg",
    read: "5 min",
  },
];

export default async function HomePage() {
  const [destinations, featuredDestinations, featuredPackages, offers, testimonials] = await Promise.all([
    prisma.destination.findMany({
      where: { published: true },
      select: { slug: true, name: true, country: true },
      orderBy: { sortOrder: "asc" },
    }),
    getFeaturedDestinations(6),
    getFeaturedPackages(3),
    getActiveOffers(1),
    getTestimonials(4),
  ]);

  const heroDestination = featuredDestinations[0];
  const bento = featuredDestinations.slice(0, 3);
  const more = featuredDestinations.slice(3, 6);
  const offer = offers[0];

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-nature.jpg"
            alt="Snow-capped mountain peaks rising above a sea of clouds at dusk"
            fill
            priority
            sizes="100vw"
            className="animate-slow-zoom object-cover object-[55%_center]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,14,15,0.88)_0%,rgba(6,14,15,0.6)_38%,rgba(6,14,15,0.18)_68%,rgba(6,14,15,0.55)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40" />
        </div>

        <div className="container-x relative z-10 flex flex-1 flex-col justify-end pb-8 pt-36 sm:pt-40 lg:pb-10">
          <div className="max-w-[720px]">
            <p className="animate-fade-up text-[9.5px] font-medium uppercase tracking-[0.42em] text-gold-soft" style={{ animationDelay: "0.1s" }}>
              Bespoke journeys · Since 2009
            </p>

            <div className="animate-fade-up" style={{ animationDelay: "0.62s" }}>
              <span className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.07] py-2 pl-4 pr-5 backdrop-blur-md">
                <span className="relative h-6 w-6 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                  <Image
                    src="/images/hero-banner.jpg"
                    alt=""
                    width={24}
                    height={24}
                    className="relative h-6 w-6 rounded-full object-cover ring-1 ring-white/30"
                  />
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/70">
                  Private Atelier · Est. 2009
                </span>
              </span>
            </div>

            <h1 className="display-hero mt-6 text-white">
              <span className="block overflow-hidden">
                <span className="block animate-fade-up" style={{ animationDelay: "0.18s" }}>
                  Extraordinary
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="block animate-fade-up" style={{ animationDelay: "0.28s" }}>
                  Journeys
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  className="block animate-fade-up font-display italic text-gold-soft"
                  style={{ animationDelay: "0.38s" }}
                >
                  Await
                </span>
              </span>
            </h1>
            <p
              className="mt-7 max-w-lg animate-fade-up text-[14px] leading-[1.9] text-white/65 sm:text-[15px]"
              style={{ animationDelay: "0.5s" }}
            >
              Discover the world&apos;s most exclusive destinations through our curated luxury
              experiences. Every itinerary, every transfer, every table — crafted to perfection.
            </p>

            <div
              className="mt-8 flex animate-fade-up flex-wrap items-center gap-3"
              style={{ animationDelay: "0.6s" }}
            >
              <Link href="/destinations" className="btn-gold group">
                Explore destinations
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/about#story" className="btn-ghost-light group">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/40">
                  <Play className="h-2.5 w-2.5 fill-white" />
                </span>
                Watch our story
              </Link>
            </div>

            <div
              className="mt-9 flex animate-fade-up items-center gap-4"
              style={{ animationDelay: "0.7s" }}
            >
              <div className="flex -space-x-2">
                {["#2E5548", "#B26A45", "#C6A15B", "#173B36"].map((c, i) => (
                  <span
                    key={i}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink/70 font-display text-[10px] text-cream"
                    style={{ backgroundColor: c }}
                  >
                    {["AM", "JR", "SK", "LT"][i]}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-2.5 w-2.5 fill-gold text-gold" />
                  ))}
                  <span className="ml-1 text-[10px] text-white/70">4.9 / 5</span>
                </div>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Trusted by 12,000+ travellers
                </p>
              </div>
            </div>
          </div>

          {heroDestination ? (
            <Link
              href={`/destinations/${heroDestination.slug}`}
              className="group absolute right-12 top-[30%] hidden w-[250px] xl:block"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[3px] border border-white/20">
                <SmartImage
                  src={heroDestination.heroImage}
                  alt={heroDestination.name}
                  sizes="250px"
                  className="object-cover transition-transform duration-[1400ms] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[8px] uppercase tracking-[0.28em] text-gold-soft">
                    This season&apos;s muse
                  </p>
                  <p className="mt-1 font-display text-[24px] leading-tight text-white">
                    {heroDestination.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-white/55">
                    <MapPin className="h-2.5 w-2.5" /> {heroDestination.country}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[8.5px] uppercase tracking-[0.22em] text-white/45">
                <span>Discover the journey</span>
                <ArrowUpRight className="h-3 w-3 text-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </Link>
          ) : null}

          <div className="mt-12 animate-fade-up lg:mt-16" style={{ animationDelay: "0.75s" }}>
            <div className="mb-2.5 flex items-center gap-2 text-[8.5px] uppercase tracking-[0.28em] text-white/45">
              <Sparkles className="h-3 w-3 text-gold" />
              Begin with a destination, a date, or simply an idea
            </div>
            <HeroSearch destinations={destinations} />
          </div>
        </div>

        <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-90 items-center gap-3 text-[8px] uppercase tracking-[0.4em] text-white/35 xl:flex">
          <span className="h-px w-10 bg-white/25" />
          Scroll to explore
        </div>
      </section>

      {/* ── DESTINATION MARQUEE ──────────────────────────────────────── */}
      <div className="overflow-hidden border-y border-line bg-paper py-4">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {[...Array(2)].map((_, dup) => (
            <div key={dup} className="flex items-center gap-10">
              {["Santorini", "Kyoto", "Serengeti", "Maldives", "Iceland", "Marrakech", "Bali", "Dubai", "Swiss Alps", "Machu Picchu"].map(
                (name) => (
                  <span key={`${dup}-${name}`} className="flex items-center gap-10">
                    <span className="font-display text-[19px] italic text-ink/45">{name}</span>
                    <span className="h-1 w-1 rounded-full bg-gold/60" />
                  </span>
                )
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── INTRODUCTION ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream py-20 sm:py-28 lg:py-32">
        <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full border border-gold/10" />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">
              <span className="h-px w-8 bg-gold/60" />
              The atelier
            </p>
            <h2 className="display-section mt-6 text-ink">
              We compose journeys the way a{" "}
              <em className="font-display italic text-forest">novelist</em> builds a world.
            </h2>
            <p className="mt-6 max-w-md text-[14px] leading-[1.95] text-ink/55">
              Luxe Voyages is a private travel atelier, not a booking engine. We begin with a
              conversation, then design an itinerary around the way you like to move through the
              world — unhurried mornings, remarkable tables, doors that open only for our guests.
            </p>
            <p className="mt-4 max-w-md text-[14px] leading-[1.95] text-ink/55">
              Sixteen years, forty-eight countries, and one enduring belief: the finest luxury is
              feeling that a place was expecting you.
            </p>
            <div className="mt-8 flex items-center gap-5">
              <Link href="/about" className="btn-outline group">
                Our philosophy
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <div className="hidden sm:block">
                <p className="font-display text-[19px] italic text-forest">Elise Marchand</p>
                <p className="text-[8.5px] uppercase tracking-[0.24em] text-ink/40">Founder & creative director</p>
              </div>
            </div>
          </Reveal>

          <div className="relative lg:col-span-7 lg:pl-10">
            <Reveal delay={0.1}>
              <div className="relative ml-auto aspect-[5/4] w-[86%] overflow-hidden rounded-[4px]">
                <SmartImage
                  src="/images/mountain-hike.jpg"
                  alt="Travellers walking a mountain trail at dawn"
                  sizes="(max-width: 1024px) 86vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/25 to-transparent" />
              </div>
            </Reveal>
            <Reveal delay={0.2} className="absolute -bottom-8 left-0 w-[46%] sm:-bottom-10">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] border-[7px] border-cream shadow-soft">
                <SmartImage
                  src="/images/kyoto.jpg"
                  alt="A quiet street in Kyoto at dusk"
                  sizes="(max-width: 1024px) 40vw, 22vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={0.3} className="absolute -right-2 bottom-10 sm:right-2">
              <div className="rounded-[3px] bg-forest px-6 py-5 text-cream shadow-card">
                <p className="font-display text-[40px] leading-none text-gold-soft">16</p>
                <p className="mt-1 max-w-[110px] text-[9px] uppercase leading-relaxed tracking-[0.2em] text-cream/55">
                  Years of quiet obsession
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── FEATURED DESTINATIONS ───────────────────────────────────── */}
      <section className="bg-paper py-20 sm:py-24 lg:py-28">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Where to next"
                title={
                  <>
                    Places that stay with you
                    <span className="text-gold">.</span>
                  </>
                }
              />
            </Reveal>
            <Reveal delay={0.1} className="sm:pb-2">
              <Link
                href="/destinations"
                className="group inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/70 transition hover:border-gold hover:text-ink"
              >
                All {destinations.length} destinations
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:h-[720px] lg:grid-cols-12 lg:grid-rows-2">
            {bento[0] ? (
              <Reveal className="lg:col-span-7 lg:row-span-2" delay={0.05}>
                <DestinationCard
                  destination={bento[0]}
                  large
                  priority
                  className="h-[380px] sm:h-[440px] lg:h-full"
                />
              </Reveal>
            ) : null}
            {bento.slice(1).map((d, i) => (
              <Reveal key={d.id} className="lg:col-span-5" delay={0.12 + i * 0.08}>
                <DestinationCard destination={d} className="h-[300px] lg:h-full" />
              </Reveal>
            ))}
          </div>

          {more.length ? (
            <div className="mt-10 grid gap-x-10 gap-y-1 sm:grid-cols-2">
              {more.map((d) => (
                <Link
                  key={d.id}
                  href={`/destinations/${d.slug}`}
                  className="group flex items-center gap-4 border-b border-line py-4 transition-colors hover:border-gold"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
                    <SmartImage src={d.image} alt={d.name} sizes="56px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[21px] leading-tight text-ink">{d.name}</p>
                    <p className="text-[9.5px] uppercase tracking-[0.18em] text-ink/40">
                      {d.country} · {d.category}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-ink/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ── POPULAR JOURNEYS ────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-20 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-gold/[0.06] blur-[120px]" />
        <div className="container-x relative">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <Reveal>
              <SectionHeading
                light
                eyebrow="Signature journeys"
                title={
                  <>
                    Our most requested
                    <br />
                    <em className="italic text-gold-soft">itineraries</em>
                  </>
                }
                description="Small groups, private guides and the kind of access that cannot be booked elsewhere."
              />
            </Reveal>
            <Reveal delay={0.1} className="sm:pb-2">
              <Link href="/packages" className="btn-ghost-light group">
                View all journeys
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredPackages.map((pkg) => (
              <StaggerItem key={pkg.id}>
                <PackageCard pkg={pkg} dark />
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[0.18em] text-cream/35">
            <span>Every journey includes a dedicated travel designer</span>
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Flexible cancellation up to 30 days
            </span>
          </div>
        </div>
      </section>

      {/* ── EXPERIENCES ─────────────────────────────────────────────── */}
      <section className="bg-sand py-20 sm:py-24 lg:py-28">
        <div className="container-x grid items-stretch gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <ParallaxImage
              src="/images/forest-mist.jpg"
              alt="Mist drifting over a green mountain valley"
              className="h-[420px] rounded-[4px] sm:h-[560px] lg:h-full"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 rounded-[4px] bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7">
              <Quote className="h-7 w-7 text-gold" strokeWidth={1} />
              <p className="mt-3 max-w-sm font-display text-[24px] font-light italic leading-snug text-cream">
                “The opposite of a tourist is not a local. It is someone with time.”
              </p>
              <p className="mt-3 text-[8.5px] uppercase tracking-[0.28em] text-cream/50">
                Elise Marchand · Founder
              </p>
            </div>
          </Reveal>

          <div className="flex flex-col justify-center">
            <Reveal>
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" />
                Exclusive experiences
              </p>
              <h2 className="display-section mt-5 text-ink">
                Access is an <em className="italic text-forest">art form</em>.
              </h2>
              <p className="mt-5 max-w-md text-[14px] leading-[1.9] text-ink/55">
                A table in a chef&apos;s own kitchen. A museum before it opens. A helicopter at
                first light. We spend our days building relationships so your days feel effortless.
              </p>
            </Reveal>

            <div className="mt-9 divide-y divide-ink/10 border-y border-ink/10">
              {experiences.map((exp, i) => (
                <Reveal key={exp.title} delay={i * 0.08}>
                  <Link href={exp.href} className="group flex items-center gap-5 py-5">
                    <span className="font-display text-[13px] italic text-gold">0{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-[22px] leading-tight text-ink transition-colors group-hover:text-forest">
                        {exp.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-[11.5px] text-ink/45">{exp.description}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink/50 transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2}>
              <Link href="/experiences" className="btn-dark mt-8 group">
                Discover experiences
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── WHY US + STATS ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-20 text-cream sm:py-24 lg:py-28">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow text-gold-soft">
                <span className="h-px w-8 bg-gold/60" />
                The difference
              </p>
              <h2 className="display-section mt-5 text-cream">
                Why the discerning
                <br />
                travel <em className="italic text-gold-soft">with us</em>.
              </h2>
              <p className="mt-5 max-w-sm text-[13.5px] leading-[1.9] text-cream/50">
                We are small by design. That means one designer owns your journey from first
                sketch to final transfer — and answers the phone when you call.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-[3px] border border-white/10 bg-white/[0.03] p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <Headphones className="h-5 w-5" strokeWidth={1.4} />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-cream">24/7 on-trip concierge</p>
                  <p className="text-[10.5px] text-cream/40">A real person, in your timezone.</p>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-7">
              <div className="grid gap-px overflow-hidden rounded-[3px] bg-white/10 sm:grid-cols-2">
                {[
                  {
                    icon: Compass,
                    title: "Designed, not packaged",
                    text: "Every itinerary is drawn from scratch around your pace, palate and curiosities.",
                  },
                  {
                    icon: Gem,
                    title: "Rare access",
                    text: "Private openings, family estates and guides who have lived the places they show.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Quietly reliable",
                    text: "Vetted partners, 24/7 support and flexible terms, so the unexpected stays charming.",
                  },
                  {
                    icon: Headphones,
                    title: "One point of contact",
                    text: "A dedicated designer and concierge, from first idea to the flight home.",
                  },
                ].map((item, i) => (
                  <Reveal key={item.title} delay={i * 0.06}>
                    <div className="h-full bg-ink p-7 transition-colors duration-500 hover:bg-white/[0.03]">
                      <item.icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
                      <h3 className="mt-4 font-display text-[21px] text-cream">{item.title}</h3>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-cream/40">{item.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-y-10 border-t border-white/10 pt-10 lg:grid-cols-4">
            {[
              { value: 16, suffix: "", label: "Years of craft" },
              { value: 48, suffix: "", label: "Countries covered" },
              { value: 12400, suffix: "+", label: "Journeys composed" },
              { value: 98, suffix: "%", label: "Guests who return" },
            ].map((stat) => (
              <div key={stat.label} className="text-center lg:text-left">
                <p className="font-display text-[42px] leading-none text-gold-soft sm:text-[52px]">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-[9px] uppercase tracking-[0.24em] text-cream/40">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SPECIAL OFFER ───────────────────────────────────────────── */}
      {offer ? (
        <section className="relative bg-paper py-20 sm:py-24">
          <div className="container-x">
            <Reveal>
              <div className="relative overflow-hidden rounded-[4px]">
                <div className="relative h-[620px] sm:h-[540px]">
                  <SmartImage
                    src={offer.image}
                    alt={offer.title}
                    sizes="100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
                </div>
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full px-6 sm:px-10 lg:px-14">
                    <div
                      className="max-w-[480px] rounded-[3px] bg-cream/95 p-7 shadow-card backdrop-blur-md sm:p-9 animate-fade-up"
                      style={{ animationDelay: "0.35s" }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-gold px-3 py-1 text-[8.5px] font-bold uppercase tracking-[0.16em] text-ink">
                          {offer.badge}
                        </span>
                        <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-ink/45">
                          <CalendarDays className="h-3 w-3" />
                          {offer.expiresAt ? `Until ${formatDate(offer.expiresAt, { month: "long", day: "numeric" })}` : "Limited departure"}
                        </span>
                      </div>
                      <p className="mt-5 text-[9px] uppercase tracking-[0.26em] text-gold">{offer.subtitle}</p>
                      <h2 className="mt-2 font-display text-[34px] leading-[1.08] text-ink sm:text-[40px]">
                        {offer.title}
                      </h2>
                      <p className="mt-3 text-[12.5px] leading-relaxed text-ink/55">{offer.description}</p>
                      <div className="mt-6 flex items-center gap-5">
                        <p className="font-display text-[42px] leading-none text-forest">
                          {offer.discount}
                        </p>
                        <span className="h-8 w-px bg-ink/15" />
                        <p className="text-[9px] uppercase leading-relaxed tracking-[0.18em] text-ink/40">
                          On selected
                          <br />
                          departures
                        </p>
                      </div>
                      <Link href={offer.ctaHref} className="btn-gold mt-6 group w-full sm:w-auto">
                        {offer.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ── JOURNAL ─────────────────────────────────────────────────── */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Travel inspiration"
                title={
                  <>
                    Notes from the <em className="italic text-forest">field</em>
                  </>
                }
              />
            </Reveal>
            <Reveal delay={0.08}>
              <Link href="/experiences" className="group inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/70 transition hover:border-gold hover:text-ink">
                The journal
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <StaggerGroup className="mt-10 grid gap-8 md:grid-cols-3">
            {journal.map((story) => (
              <StaggerItem key={story.title}>
                <Link href="/experiences" className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[3px]">
                    <SmartImage
                      src={story.image}
                      alt={story.title}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-ink">
                      {story.category}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.18em] text-ink/35">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {story.read} read
                    </span>
                    <span className="h-1 w-1 rounded-full bg-gold" />
                    <span>The Voyage Letter</span>
                  </div>
                  <h3 className="mt-2 font-display text-[23px] leading-[1.2] text-ink transition-colors group-hover:text-forest">
                    {story.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-ink/45">{story.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Read the story <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-sand py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/15" />
        <div className="container-x relative">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Guest letters"
              title={
                <>
                  In their <em className="italic text-forest">own words</em>
                </>
              }
            />
          </Reveal>
          <div className="mt-10">
            <TestimonialCarousel
              items={testimonials.map((t) => ({
                id: t.id,
                name: t.name,
                location: t.location,
                quote: t.quote,
                tripName: t.tripName,
                rating: t.rating,
              }))}
            />
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ──────────────────────────────────────────────── */}
      <section className="bg-pine py-16 text-cream sm:py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow text-gold-soft">
              <span className="h-px w-8 bg-gold/60" />
              The Voyage Letter
            </p>
            <h2 className="display-section mt-4 text-cream">
              Letters from <em className="italic text-gold-soft">elsewhere</em>.
            </h2>
            <p className="mt-4 max-w-md text-[13px] leading-[1.9] text-cream/50">
              Rare places, quiet seasons and considered journeys. One letter a month, written by
              the people who plan them.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="lg:pl-10">
            <NewsletterForm dark />
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[9px] uppercase tracking-[0.16em] text-cream/30">
              <span>No noise</span>
              <span>Unsubscribe anytime</span>
              <span>12,400 readers</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
