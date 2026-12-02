import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

export function PageHero({
  image,
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
  height = "md",
  align = "left",
}: {
  image: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  crumbs?: { href: string; label: string }[];
  children?: React.ReactNode;
  height?: "sm" | "md" | "lg";
  align?: "left" | "center";
}) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden bg-ink",
        height === "sm" ? "min-h-[360px]" : height === "lg" ? "min-h-[620px]" : "min-h-[460px]"
      )}
    >
      <SmartImage
        src={image}
        alt=""
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 to-transparent" />
      <div className="container-x relative z-10 flex min-h-[inherit] flex-col justify-end pb-12 pt-32 sm:pb-16">
        {crumbs.length ? (
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/45">
            <Link href="/" className="transition hover:text-gold">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-2">
                <ChevronRight className="h-2.5 w-2.5 text-white/25" />
                <Link href={c.href} className="transition hover:text-gold">
                  {c.label}
                </Link>
              </span>
            ))}
          </nav>
        ) : null}
        <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
          <p className="eyebrow text-gold-soft">
            <span className="h-px w-8 bg-gold/60" />
            {eyebrow}
          </p>
          <h1 className="display-section mt-5 text-white">{title}</h1>
          {description ? (
            <p className="mt-5 max-w-xl text-[14px] leading-[1.9] text-white/60">{description}</p>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
