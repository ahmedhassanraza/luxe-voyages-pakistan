"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";

type Day = {
  id: string;
  day: number;
  title: string;
  description: string;
  meals: string | null;
  accommodation: string | null;
};

export function ItineraryAccordion({ days }: { days: Day[] }) {
  const [open, setOpen] = useState<number | null>(days[0]?.day ?? null);

  return (
    <div className="divide-y divide-line border-y border-line">
      {days.map((d) => {
        const isOpen = open === d.day;
        return (
          <div key={d.id}>
            <button
              onClick={() => setOpen(isOpen ? null : d.day)}
              className="flex w-full items-center gap-4 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-[13px] text-forest">
                {String(d.day).padStart(2, "0")}
              </span>
              <span className="flex-1">
                <span className="block text-[9px] uppercase tracking-[0.2em] text-gold">Day {d.day}</span>
                <span className="mt-0.5 block font-display text-[20px] leading-tight text-ink">{d.title}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-ink/40 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 pl-[52px]">
                    <p className="max-w-xl text-[12.5px] leading-[1.9] text-ink/55">{d.description}</p>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[9.5px] uppercase tracking-[0.14em] text-ink/35">
                      {d.meals ? <span>Meals · {d.meals}</span> : null}
                      {d.accommodation ? <span>Stay · {d.accommodation}</span> : null}
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
