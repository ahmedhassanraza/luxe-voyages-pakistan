import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, MapPin, ShieldCheck, Star, Users } from "lucide-react";
import { BookingForm } from "@/components/site/booking-form";
import { SmartImage } from "@/components/ui/smart-image";
import { requireUser } from "@/lib/auth";
import { getPackageBySlug } from "@/lib/queries";
import { formatCurrency, formatDate, parseList } from "@/lib/utils";

export const metadata: Metadata = { title: "Reserve your journey" };
export const dynamic = "force-dynamic";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const user = await requireUser();
  const { slug } = await params;
  const { date } = await searchParams;
  const pkg = await getPackageBySlug(slug);
  if (!pkg || pkg.status !== "ACTIVE") notFound();

  const dates = parseList(pkg.availableDates).sort();

  return (
    <section className="bg-cream pb-20 pt-28 sm:pt-32">
      <div className="container-x">
        <Link
          href={`/packages/${pkg.slug}`}
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink/45 transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to the journey
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <p className="eyebrow">
              <span className="h-px w-8 bg-gold/60" /> Reservation
            </p>
            <h1 className="display-section mt-4 text-ink">
              Let&apos;s arrange <em className="italic text-forest">{pkg.title}</em>.
            </h1>
            <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-ink/55">
              A few details and we will take it from here. Your dedicated designer, Camille, will
              confirm availability within one working day — and then the enjoyable part begins.
            </p>

            <div className="mt-8">
              <BookingForm
                pkg={{
                  id: pkg.id,
                  slug: pkg.slug,
                  title: pkg.title,
                  price: pkg.price,
                  currency: pkg.currency,
                  durationDays: pkg.durationDays,
                  maxTravelers: pkg.maxTravelers,
                  image: pkg.image,
                  dates,
                }}
                user={{ name: user.name, email: user.email }}
                initialDate={date}
              />
            </div>
          </div>

          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-28 overflow-hidden rounded-[4px] border border-line bg-paper shadow-soft">
              <div className="relative h-44">
                <SmartImage src={pkg.image} alt={pkg.title} sizes="400px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[8.5px] uppercase tracking-[0.24em] text-gold-soft">
                    {pkg.destination.region} · {pkg.category}
                  </p>
                  <p className="mt-1 font-display text-[24px] leading-tight text-white">{pkg.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-[10px] text-white/60">
                    <MapPin className="h-3 w-3" /> {pkg.destination.name}, {pkg.destination.country}
                  </p>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.18em] text-ink/40">From, per person</p>
                    <p className="font-display text-[30px] leading-none text-ink">
                      {formatCurrency(pkg.price, pkg.currency)}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-[10px] text-forest">
                    <Star className="h-3 w-3 fill-gold text-gold" /> {pkg.rating.toFixed(1)}
                  </span>
                </div>
                <div className="mt-4 space-y-2.5 text-[11.5px] text-ink/55">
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
                      <Users className="h-3.5 w-3.5" /> Group
                    </span>
                    <span className="font-medium text-ink">Max {pkg.maxTravelers}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5" /> Protection
                    </span>
                    <span className="font-medium text-ink">Fully insured</span>
                  </p>
                </div>
                <div className="mt-4 rounded-[3px] bg-sand/60 p-3 text-[10px] leading-relaxed text-ink/50">
                  Deposit of 20% ({formatCurrency(pkg.price * 0.2, pkg.currency)} per person) secures
                  your place. Balance due 60 days before departure.
                </div>
                <p className="mt-4 text-[9.5px] uppercase tracking-[0.16em] text-ink/35">
                  Next departure · {dates[0] ? formatDate(dates[0]) : "On request"}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
