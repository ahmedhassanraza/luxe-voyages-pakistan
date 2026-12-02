"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

function useUpdater(basePath: string) {
  const router = useRouter();
  const params = useSearchParams();
  return (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`${basePath}${next.toString() ? `?${next.toString()}` : ""}`);
  };
}

export function DestinationFilters({
  regions,
  categories,
}: {
  regions: string[];
  categories: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const update = useUpdater("/destinations");
  const [q, setQ] = useState(params.get("q") ?? "");
  const hasFilters = ["q", "region", "category", "sort"].some((k) => params.get(k));

  return (
    <div className="rounded-[4px] border border-line bg-paper p-4 shadow-soft sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update("q", q.trim());
          }}
          className="flex items-center gap-2 rounded-[3px] border border-line px-3.5"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-gold" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a country, region or feeling…"
            className="w-full bg-transparent py-3 text-[12.5px] placeholder:text-ink/35 focus:outline-none"
            aria-label="Search destinations"
          />
        </form>
        <select
          value={params.get("region") ?? ""}
          onChange={(e) => update("region", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Filter by region"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          value={params.get("category") ?? ""}
          onChange={(e) => update("category", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Filter by travel style"
        >
          <option value="">All styles</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={params.get("sort") ?? ""}
          onChange={(e) => update("sort", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Sort destinations"
        >
          <option value="">Curated order</option>
          <option value="rating">Highest rated</option>
          <option value="name">Alphabetical</option>
        </select>
        {hasFilters ? (
          <button
            onClick={() => router.push("/destinations")}
            className="flex items-center justify-center gap-1.5 px-3 text-[10px] uppercase tracking-[0.16em] text-ink/45 transition hover:text-ink"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        ) : (
          <span className="hidden items-center gap-1.5 px-3 text-[9px] uppercase tracking-[0.16em] text-ink/30 lg:flex">
            <SlidersHorizontal className="h-3 w-3" /> Refine
          </span>
        )}
      </div>
    </div>
  );
}

export function PackageFilters({
  destinations,
  categories,
}: {
  destinations: { slug: string; name: string; country: string }[];
  categories: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const update = useUpdater("/packages");
  const [q, setQ] = useState(params.get("q") ?? "");
  const hasFilters = ["q", "destination", "category", "sort", "price", "month"].some((k) => params.get(k));

  return (
    <div className="rounded-[4px] border border-line bg-paper p-4 shadow-soft sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update("q", q.trim());
          }}
          className="flex items-center gap-2 rounded-[3px] border border-line px-3.5"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-gold" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search journeys, places, styles…"
            className="w-full bg-transparent py-3 text-[12.5px] placeholder:text-ink/35 focus:outline-none"
            aria-label="Search tour packages"
          />
        </form>
        <select
          value={params.get("destination") ?? ""}
          onChange={(e) => update("destination", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Filter by destination"
        >
          <option value="">All destinations</option>
          {destinations.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={params.get("category") ?? ""}
          onChange={(e) => update("category", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Filter by journey type"
        >
          <option value="">All journey types</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={params.get("sort") ?? ""}
          onChange={(e) => update("sort", e.target.value)}
          className="input cursor-pointer py-3 text-[12.5px]"
          aria-label="Sort journeys"
        >
          <option value="">Recommended</option>
          <option value="price-asc">Price · low to high</option>
          <option value="price-desc">Price · high to low</option>
          <option value="rating">Highest rated</option>
          <option value="duration">Shortest duration</option>
        </select>
        {hasFilters ? (
          <button
            onClick={() => router.push("/packages")}
            className="flex items-center justify-center gap-1.5 px-3 text-[10px] uppercase tracking-[0.16em] text-ink/45 transition hover:text-ink"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        ) : (
          <span className="hidden items-center gap-1.5 px-3 text-[9px] uppercase tracking-[0.16em] text-ink/30 lg:flex">
            <SlidersHorizontal className="h-3 w-3" /> Refine
          </span>
        )}
      </div>
    </div>
  );
}
