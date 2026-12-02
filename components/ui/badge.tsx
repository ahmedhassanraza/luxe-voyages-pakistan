import { cn, statusTone, prettyStatus } from "@/lib/utils";

export function Badge({
  status,
  className,
  label,
}: {
  status: string;
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ring-1 ring-inset",
        statusTone[status] ?? "bg-stone-100 text-stone-600 ring-stone-200",
        className
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current opacity-70" />
      {label ?? prettyStatus(status)}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center", className)}>
      {eyebrow ? (
        <p className={cn("eyebrow mb-5", light && "text-gold-soft", align === "center" && "justify-center")}>
          <span className="h-px w-8 bg-gold/60" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className={cn("display-section text-balance", light ? "text-cream" : "text-ink")}>{title}</h2>
      {description ? (
        <p
          className={cn(
            "mt-5 max-w-xl text-[14.5px] leading-relaxed",
            light ? "text-cream/60" : "text-ink/55",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
