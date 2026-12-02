import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock3, ArrowRight, Compass, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/ui/reveal";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Contact",
  description: "Speak to a Luxe Voyages travel designer about your next journey.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const user = await getCurrentUser();

  return (
    <>
      <PageHero
        image="/images/venice.jpg"
        eyebrow="Start a conversation"
        title={
          <>
            Tell us where your
            <br />
            mind keeps <em className="italic text-gold-soft">wandering</em>.
          </>
        }
        description="A destination, a date, or simply a feeling. We will reply within one working day with ideas and an honest point of view."
        crumbs={[{ href: "/contact", label: "Contact" }]}
        height="md"
      />

      <section className="bg-cream py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow">
                <span className="h-px w-8 bg-gold/60" /> The atelier
              </p>
              <h2 className="display-section mt-4 text-ink">
                We are <em className="italic text-forest">listening</em>.
              </h2>
              <p className="mt-4 text-[13px] leading-[1.9] text-ink/55">
                Every journey begins with a conversation — usually fifteen minutes, occasionally an
                hour. There is no obligation and no script.
              </p>

              <div className="mt-8 space-y-3">
                {[
                  { icon: Phone, label: "Call us", value: "+1 (415) 555-0148", href: "tel:+14155550148", note: "24/7 while you travel" },
                  { icon: Mail, label: "Write to us", value: "concierge@luxevoyages.com", href: "mailto:concierge@luxevoyages.com", note: "Replies within a day" },
                  { icon: MapPin, label: "Visit the atelier", value: "214 Pacific Avenue, San Francisco", href: "#", note: "By appointment, Mon–Fri" },
                  { icon: Clock3, label: "Studio hours", value: "9am – 6pm PST", href: "#", note: "Emergency line always open" },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="flex items-start gap-3 rounded-[3px] border border-line bg-paper p-4 transition hover:border-gold/50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
                      <item.icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <div>
                      <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/35">{item.label}</p>
                      <p className="mt-0.5 text-[12px] font-medium text-ink">{item.value}</p>
                      <p className="text-[9.5px] text-ink/35">{item.note}</p>
                    </div>
                  </a>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="mt-6 rounded-[4px] bg-pine p-5 text-cream">
              <Sparkles className="h-4 w-4 text-gold" />
              <p className="mt-2 font-display text-[21px] leading-snug">
                Prefer to be called?
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-cream/45">
                Leave your number in the message and a designer will ring at a time that suits you.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <Reveal>
              <div className="rounded-[4px] border border-line bg-paper p-6 shadow-soft sm:p-8">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-gold" />
                  <p className="text-[9px] uppercase tracking-[0.22em] text-gold">Enquiry form</p>
                </div>
                <h2 className="mt-2 font-display text-[30px] leading-tight text-ink">
                  A few details, and we will take it from there.
                </h2>
                <p className="mt-1.5 text-[11.5px] text-ink/45">
                  Fields marked with a name and email are all we truly need.
                </p>
                <div className="mt-6">
                  <ContactForm user={user ? { name: user.name, email: user.email } : null} />
                </div>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { n: "01", t: "We read, properly", d: "Your note goes to a designer, never a call centre." },
                { n: "02", t: "A considered reply", d: "Ideas, honest advice and a sense of budget — within a day." },
                { n: "03", t: "Then the fun part", d: "We sketch an itinerary and refine it together." },
              ].map((step) => (
                <div key={step.n} className="rounded-[3px] border border-line bg-paper p-4">
                  <p className="font-display text-[13px] italic text-gold">{step.n}</p>
                  <p className="mt-2 text-[11.5px] font-medium text-ink">{step.t}</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-ink/40">{step.d}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[3px] bg-sand p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11.5px] font-medium text-ink">Already a guest?</p>
                <p className="text-[10.5px] text-ink/45">Message your designer directly from your dashboard.</p>
              </div>
              <Link href={user ? "/dashboard/support" : "/login"} className="btn-dark btn-sm group shrink-0">
                {user ? "Go to concierge" : "Sign in"} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
