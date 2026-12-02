import Link from "next/link";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import type { Destination } from "@prisma/client";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

export function DestinationCard({
  destination,
  className,
  priority = false,
  large = false,
}: {
  destination: Destination;
  className?: string;
  priority?: boolean;
  large?: boolean;
}) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={cn("group relative block overflow-hidden rounded-[4px] bg-pine", className)}
    >
      <div className="absolute inset-0">
        <SmartImage
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          priority={priority}
          sizes={large ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 1024px) 100vw, 30vw"}
          className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/5" />
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <span className="rounded-full border border-white/25 bg-ink/20 px-3 py-1.5 text-[8.5px] font-medium uppercase tracking-[0.22em] text-white/85 backdrop-blur-md">
          {destination.category}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-ink/25 px-2.5 py-1.5 text-[10px] text-white/90 backdrop-blur-md">
          <Star className="h-3 w-3 fill-gold text-gold" />
          {destination.rating.toFixed(1)}
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.24em] text-gold-soft">
          <MapPin className="h-3 w-3" />
          {destination.country} · {destination.region}
        </p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <h3
            className={cn(
              "font-display font-light text-white",
              large ? "text-[34px] leading-[1.05] sm:text-[42px]" : "text-[27px] leading-tight"
            )}
          >
            {destination.name}
          </h3>
          <span className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 line-clamp-1 max-w-md text-[11.5px] text-white/55">{destination.tagline}</p>
      </div>
    </Link>
  );
}
