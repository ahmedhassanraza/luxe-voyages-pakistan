import Link from "next/link";
import { Compass, Star } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <SmartImage
          src="/images/kyoto.jpg"
          alt="A quiet street in Kyoto at dusk"
          priority
          sizes="45vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/" className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-gold" strokeWidth={1.2} />
            <span className="font-display text-[26px] text-white">Luxe Voyages</span>
          </Link>
          <div className="max-w-sm">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-gold text-gold" />
              ))}
            </div>
            <p className="mt-4 font-display text-[30px] font-light italic leading-[1.35] text-white">
              “The finest luxury is feeling that a place was expecting you.”
            </p>
            <p className="mt-4 text-[9px] uppercase tracking-[0.3em] text-white/45">
              Elise Marchand · Founder
            </p>
            <div className="mt-8 flex items-center gap-6 border-t border-white/15 pt-5 text-[9px] uppercase tracking-[0.18em] text-white/40">
              <span>Est. 2009</span>
              <span>48 countries</span>
              <span>12,400 journeys</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col bg-cream">
        <div className="flex items-center justify-between px-5 py-5 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-gold" />
            <span className="font-display text-[22px]">Luxe Voyages</span>
          </Link>
          <Link href="/" className="text-[9px] uppercase tracking-[0.2em] text-ink/45">
            Back to site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-[430px]">{children}</div>
        </div>
        <div className="px-5 pb-6 text-center text-[9px] uppercase tracking-[0.18em] text-ink/30">
          © {new Date().getFullYear()} Luxe Voyages · Private travel atelier
        </div>
      </main>
    </div>
  );
}
