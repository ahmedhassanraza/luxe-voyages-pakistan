import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  href,
  accent = false,
}: {
  label: string;
  value: string | number;
  caption?: string;
  icon: LucideIcon;
  href?: string;
  accent?: boolean;
}) {
  const inner = (
    <div
      className={cn(
        "group h-full rounded-[4px] border p-5 transition-all duration-300",
        accent
          ? "border-gold/30 bg-gradient-to-br from-[#12312c] to-ink text-cream"
          : "border-ink/[0.07] bg-paper hover:border-gold/40 hover:shadow-soft"
      )}
    >
      <div className="flex items-start justify-between">
        <p
          className={cn(
            "text-[9px] font-semibold uppercase tracking-[0.18em]",
            accent ? "text-cream/45" : "text-ink/40"
          )}
        >
          {label}
        </p>
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full",
            accent ? "bg-gold/15 text-gold-soft" : "bg-sand text-forest"
          )}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
        </span>
      </div>
      <p className={cn("mt-3 font-display text-[34px] leading-none", accent ? "text-cream" : "text-ink")}>
        {value}
      </p>
      {caption ? (
        <p className={cn("mt-2 text-[10px]", accent ? "text-cream/40" : "text-ink/40")}>{caption}</p>
      ) : null}
      {href ? (
        <span
          className={cn(
            "mt-3 inline-flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.16em]",
            accent ? "text-gold-soft" : "text-forest"
          )}
        >
          View <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      ) : null}
    </div>
  );

  return href ? <Link href={href}>{inner}</Link> : inner;
}
