import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Gem, HeartHandshake, Leaf, Quote, Star } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ParallaxImage } from "@/components/site/parallax-image";
import { Reveal } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { SectionHeading } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story, philosophy and people behind Luxe Voyages — a private travel atelier since 2009.",
};

const timeline = [
  { year: "2009", title: "A kitchen table in San Francisco", text: "Elise Marchand begins designing journeys for twelve friends of friends. No office, one notebook." },
  { year: "2013", title: "The first expedition", text: "A private crossing of the Serengeti establishes the model: small groups, extraordinary guides, no compromises." },
  { year: "2017", title: "An atelier of our own", text: "The studio opens on Pacific Avenue, with a library of maps and a standing rule: visit every place we sell." },
  { year: "2021", title: "Quietly global", text: "Designers in Paris, Kyoto and Cape Town join. Forty-eight countries, still one point of contact per guest." },
  { year: "2026", title: "Twelve thousand journeys", text: "And the same belief we started with: the finest luxury is feeling that a place was expecting you." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="/images/mountain-hike.jpg"
        eyebrow="Our story"
        title={
          <>
            Sixteen years of
            <br />
            going <em className="italic text-gold-soft">further</em>, slowly.
          </>
        }
        description="Luxe Voyages is a private travel atelier. We are small by design, obsessive by nature, and convinced that the best journeys are composed rather than booked."
        crumbs={[{ href: "/about", label: "About" }]}
        height="lg"
      />

      <section id="story" className="bg-cream py-16 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" /> The beginning
              </p>
              <h2 className="display-section mt-4 text-ink">
                It began with a <em className="italic text-forest">notebook</em> and a stubborn idea.
              </h2>
              <div className="mt-5 space-y-4 text-[14px] leading-[1.95] text-ink/60">
                <p>
                  In 2009, Elise Marchand was a travel editor who had grown tired of watching beautiful
                  places reduced to checklists. She started designing journeys for friends: fewer stops,
                  longer stays, better tables, guides who had actually lived the places they showed.
                </p>
                <p>
                  Sixteen years later, the notebook has become a studio of twenty-two designers,
                  guides and concierges across four cities. The principle has not changed. We take on a
                  limited number of journeys each year so that every one receives the attention it
                  deserves.
                </p>
                <p>
                  We do not sell holidays. We compose the conditions for something memorable to happen
                  — and then we get out of the way.
                </p>
              </div>
              <div className="mt-7 flex items-center gap-4 border-t border-line pt-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest font-display text-[16px] text-cream">
                  EM
                </span>
                <div>
                  <p className="font-display text-[20px] italic text-ink">Elise Marchand</p>
                  <p className="text-[8.5px] uppercase tracking-[0.22em] text-ink/40">Founder & creative director</p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.1} className="relative">
              <ParallaxImage
                src="/images/traveler-map.jpg"
                alt="A travel writer's desk with maps, a camera and a notebook"
                className="h-[420px] rounded-[4px] sm:h-[520px]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute -bottom-6 -left-4 max-w-[230px] rounded-[3px] bg-paper p-5 shadow-card sm:-left-8">
                <Quote className="h-5 w-5 text-gold" strokeWidth={1.2} />
                <p className="mt-2 font-display text-[18px] italic leading-snug text-ink">
                  “We are not selling places. We are selling the way a place makes you feel.”
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-sand py-16 sm:py-20">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="What we believe"
              title={
                <>
                  Four ideas we <em className="italic text-forest">refuse</em> to compromise.
                </>
              }
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Compass, title: "Time over ground", text: "Fewer places, longer stays. The itinerary is a frame, not a race." },
              { icon: Gem, title: "Access, earned", text: "Relationships built over sixteen years, not bought through a portal." },
              { icon: HeartHandshake, title: "One person, always", text: "A named designer who knows your journey and answers their phone." },
              { icon: Leaf, title: "Lightly, deliberately", text: "Small groups, local partners and a genuine commitment to the places we love." },
            ].map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="h-full rounded-[4px] border border-line bg-paper p-6">
                  <v.icon className="h-5 w-5 text-gold" strokeWidth={1.4} />
                  <h3 className="mt-4 font-display text-[21px] leading-snug text-ink">{v.title}</h3>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-ink/45">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" /> The years
              </p>
              <h2 className="display-section mt-4 text-ink">
                A slow, deliberate <em className="italic text-forest">unfolding</em>.
              </h2>
              <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-ink/50">
                We have grown carefully, one relationship at a time. These are the moments that
                shaped the atelier.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <div className="border-l border-line">
              {timeline.map((item, i) => (
                <Reveal key={item.year} delay={i * 0.05}>
                  <div className="relative pb-8 pl-8 last:pb-0">
                    <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-gold" />
                    <p className="font-display text-[15px] italic text-gold">{item.year}</p>
                    <h3 className="mt-1 font-display text-[24px] text-ink">{item.title}</h3>
                    <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-ink/50">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-16 text-cream sm:py-20">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-gold-soft">
                <span className="h-px w-8 bg-gold/60" /> By the numbers
              </p>
              <h2 className="display-section mt-4 text-cream">
                Small studio.
                <br />
                <em className="italic text-gold-soft">Considerable</em> reach.
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-y-8 self-center">
              {[
                { value: 12400, suffix: "+", label: "Journeys composed" },
                { value: 48, suffix: "", label: "Countries" },
                { value: 22, suffix: "", label: "Designers & guides" },
                { value: 98, suffix: "%", label: "Guests who return" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-display text-[42px] leading-none text-gold-soft sm:text-[50px]">
                    <Counter value={s.value} suffix={s.suffix} />
                  </p>
                  <p className="mt-2 text-[8.5px] uppercase tracking-[0.22em] text-cream/40">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-white/10 pt-8">
            <p className="text-center text-[8.5px] uppercase tracking-[0.24em] text-cream/30">
              As featured in
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 font-display text-[20px] italic text-cream/35">
              <span>Condé Nast Traveller</span>
              <span>Travel + Leisure</span>
              <span>Monocle</span>
              <span>Financial Times</span>
              <span>Robb Report</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 sm:py-20">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="The people"
              title={
                <>
                  The ones who will <em className="italic text-forest">answer</em>.
                </>
              }
              description="No call centres, no queues. A small team of designers who travel constantly and remember your name."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { name: "Elise Marchand", role: "Founder & creative director", base: "San Francisco", initials: "EM", note: "Aegean, Japan, East Africa" },
              { name: "Camille Moreau", role: "Senior travel designer", base: "Paris", initials: "CM", note: "Europe, Morocco, private islands" },
              { name: "Kenji Sato", role: "Asia & expeditions", base: "Kyoto", initials: "KS", note: "Japan, Himalaya, small-ship voyages" },
            ].map((p) => (
              <div key={p.name} className="rounded-[4px] border border-line bg-paper p-6 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest font-display text-[20px] text-cream">
                  {p.initials}
                </span>
                <h3 className="mt-3 font-display text-[22px] text-ink">{p.name}</h3>
                <p className="text-[9px] uppercase tracking-[0.18em] text-gold">{p.role}</p>
                <p className="mt-2 text-[10.5px] text-ink/40">{p.base}</p>
                <p className="mt-2 border-t border-line pt-3 text-[10.5px] text-ink/45">{p.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[4px] bg-pine p-7 text-cream sm:flex-row">
            <div className="flex items-center gap-3">
              <Star className="h-5 w-5 text-gold" />
              <p className="font-display text-[23px]">Ready to begin? The first conversation is on us.</p>
            </div>
            <Link href="/contact" className="btn-gold shrink-0 group">
              Speak to a designer <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
