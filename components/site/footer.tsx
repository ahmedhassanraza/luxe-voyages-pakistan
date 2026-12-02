import Link from "next/link";
import { Compass, Instagram, Facebook, Linkedin, Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { NewsletterForm } from "@/components/site/newsletter-form";

const explore = [
  { href: "/destinations", label: "All destinations" },
  { href: "/packages", label: "Tour packages" },
  { href: "/experiences", label: "Experiences" },
  { href: "/about", label: "Our story" },
  { href: "/contact", label: "Speak to a designer" },
];

const account = [
  { href: "/dashboard", label: "My journeys" },
  { href: "/dashboard/wishlist", label: "Wishlist" },
  { href: "/dashboard/payments", label: "Payments & invoices" },
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create an account" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />
      <div className="container-x relative pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1.1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-gold" strokeWidth={1.2} />
              <span className="font-display text-3xl">Luxe Voyages</span>
            </Link>
            <p className="mt-5 max-w-xs text-[13px] leading-[1.9] text-cream/50">
              A private travel atelier crafting rare, deeply personal journeys for the curious few.
              Founded in 2009. Based in San Francisco, at home everywhere.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[Instagram, Facebook, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-cream/60 transition hover:border-gold hover:text-gold"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Explore</h3>
            <ul className="mt-5 space-y-3">
              {explore.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[12.5px] text-cream/55 transition hover:text-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Account</h3>
            <ul className="mt-5 space-y-3">
              {account.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[12.5px] text-cream/55 transition hover:text-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
              The Voyage Letter
            </h3>
            <p className="mt-4 text-[12.5px] leading-relaxed text-cream/50">
              Rare places, quiet seasons and considered journeys — delivered monthly.
            </p>
            <div className="mt-5">
              <NewsletterForm dark />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-4 border-t border-white/10 py-6 text-[11px] text-cream/45 sm:grid-cols-3">
          <a href="tel:+14155550148" className="flex items-center gap-2 transition hover:text-cream">
            <Phone className="h-3.5 w-3.5 text-gold/70" /> +1 (415) 555-0148
          </a>
          <a href="mailto:concierge@luxevoyages.com" className="flex items-center gap-2 transition hover:text-cream">
            <Mail className="h-3.5 w-3.5 text-gold/70" /> concierge@luxevoyages.com
          </a>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-gold/70" /> 214 Pacific Avenue, San Francisco
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-7 sm:flex-row sm:items-center">
          <p className="text-[10px] uppercase tracking-[0.18em] text-cream/30">
            © {new Date().getFullYear()} Luxe Voyages. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-[10px] uppercase tracking-[0.18em] text-cream/30">
            <Link href="/about" className="transition hover:text-cream">
              Privacy
            </Link>
            <Link href="/about" className="transition hover:text-cream">
              Terms
            </Link>
            <Link href="/contact" className="flex items-center gap-1 transition hover:text-cream">
              Travel journal <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
