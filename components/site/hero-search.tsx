"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, CalendarDays, Users, Search, ArrowRight } from "lucide-react";

type DestinationOption = { slug: string; name: string; country: string };

function monthOptions() {
  const out: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = 1; i <= 8; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push({
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    });
  }
  return out;
}

export function HeroSearch({ destinations }: { destinations: DestinationOption[] }) {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [month, setMonth] = useState("");
  const [travelers, setTravelers] = useState("2");
  const months = monthOptions();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (month) params.set("month", month);
    if (travelers) params.set("travelers", travelers);
    router.push(`/packages${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <form
      onSubmit={submit}
      className="relative z-20 w-full rounded-[4px] border border-white/40 bg-cream/95 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] backdrop-blur-md"
    >
      <div className="grid grid-cols-1 divide-y divide-line/70 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-[1.25fr_1fr_0.8fr_auto]">
        <label className="group flex cursor-pointer items-center gap-3 px-4 py-3.5 lg:border-r lg:border-line/70">
          <MapPin className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
          <span className="min-w-0 flex-1">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/40">
              Where to
            </span>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent text-[13px] text-ink focus:outline-none"
            >
              <option value="">Anywhere in the world</option>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}, {d.country}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="group flex cursor-pointer items-center gap-3 px-4 py-3.5 lg:border-r lg:border-line/70">
          <CalendarDays className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
          <span className="min-w-0 flex-1">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/40">
              When
            </span>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent text-[13px] text-ink focus:outline-none"
            >
              <option value="">Any month</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="group flex cursor-pointer items-center gap-3 px-4 py-3.5 lg:border-r lg:border-line/70">
          <Users className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
          <span className="min-w-0 flex-1">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/40">
              Travellers
            </span>
            <select
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
              className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent text-[13px] text-ink focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "traveller" : "travellers"}
                </option>
              ))}
            </select>
          </span>
        </label>

        <div className="p-2 sm:col-span-2 lg:col-span-1 lg:p-0 lg:pl-2">
          <button type="submit" className="btn-gold group h-full w-full lg:px-6">
            <Search className="h-3.5 w-3.5" />
            Find journeys
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </form>
  );
}
