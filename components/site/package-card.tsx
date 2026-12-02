import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Star, Users } from "lucide-react";
import type { Destination, TourPackage } from "@prisma/client";
import { SmartImage } from "@/components/ui/smart-image";
import { formatCurrency, cn } from "@/lib/utils";

export type PackageWithDestination = TourPackage & { destination: Destination };

export function PackageCard({
  pkg,
  className,
  dark = false,
}: {
  pkg: PackageWithDestination;
  className?: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={`/packages/${pkg.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[4px] transition-all duration-500",
        dark
          ? "border border-white/10 bg-white/[0.03] hover:border-gold/40"
          : "border border-line bg-paper hover:-translate-y-1 hover:border-gold/40 hover:shadow-card",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={pkg.image}
          alt={pkg.title}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-[1300ms] ease-out group-hover:scale-[1.07]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink">
          <Clock3 className="h-3 w-3 text-gold" />
          {pkg.durationDays} days · {pkg.durationNights} nights
        </div>
        {pkg.oldPrice ? (
          <span className="absolute right-4 top-4 rounded-full bg-gold px-2.5 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.14em] text-ink">
            Save {formatCurrency(pkg.oldPrice - pkg.price)}
          </span>
        ) : null}
        <div className="absolute bottom-3 left-4 flex items-center gap-1 text-[10px] text-white/90">
          <Star className="h-3 w-3 fill-gold text-gold" />
          {pkg.rating.toFixed(1)}
          <span className="text-white/50">({pkg.reviewCount})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-gold">
          <MapPin className="h-3 w-3" />
          {pkg.destination.name}, {pkg.destination.country}
        </p>
        <h3
          className={cn(
            "mt-2 font-display text-[23px] leading-[1.15] transition-colors",
            dark ? "text-cream group-hover:text-gold-soft" : "text-ink group-hover:text-forest"
          )}
        >
          {pkg.title}
        </h3>
        <p className={cn("mt-2 line-clamp-2 text-[12px] leading-relaxed", dark ? "text-cream/45" : "text-ink/50")}>
          {pkg.summary}
        </p>

        <div className={cn("mt-4 flex items-center gap-4 border-t pt-4 text-[10.5px]", dark ? "border-white/10 text-cream/45" : "border-line text-ink/45")}>
          <span className="flex items-center gap-1.5">
            <Users className="h-3 w-3" /> Max {pkg.maxTravelers}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3" /> {pkg.style}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className={cn("text-[9px] uppercase tracking-[0.18em]", dark ? "text-cream/35" : "text-ink/35")}>
              From, per person
            </p>
            <p className={cn("mt-0.5 font-display text-[26px] leading-none", dark ? "text-cream" : "text-ink")}>
              {formatCurrency(pkg.price, pkg.currency)}
            </p>
          </div>
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500",
              dark
                ? "border-white/20 text-cream group-hover:border-gold group-hover:bg-gold group-hover:text-ink"
                : "border-ink/15 text-ink group-hover:border-gold group-hover:bg-gold"
            )}
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
