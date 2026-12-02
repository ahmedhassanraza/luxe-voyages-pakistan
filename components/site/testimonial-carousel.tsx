"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { initials } from "@/lib/utils";

export type TestimonialItem = {
  id: string;
  name: string;
  location: string;
  quote: string;
  tripName?: string | null;
  rating: number;
};

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce || items.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 7500);
    return () => clearInterval(id);
  }, [paused, reduce, items.length]);

  if (!items.length) return null;
  const active = items[index];

  return (
    <div
      className="relative mx-auto max-w-3xl text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Quote className="mx-auto h-8 w-8 text-gold/40" strokeWidth={1} />
      <div className="relative mt-6 min-h-[260px] sm:min-h-[230px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex justify-center gap-1">
              {Array.from({ length: active.rating }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-gold text-gold" />
              ))}
            </div>
            <blockquote className="font-display text-[26px] font-light italic leading-[1.4] text-ink sm:text-[32px]">
              “{active.quote}”
            </blockquote>
            <div className="mt-7 flex items-center justify-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest font-display text-sm text-cream">
                {initials(active.name)}
              </span>
              <div className="text-left">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink">{active.name}</p>
                <p className="mt-0.5 text-[11px] text-ink/45">
                  {active.location}
                  {active.tripName ? ` · ${active.tripName}` : ""}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-center gap-5">
        <button
          onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink/60 transition hover:border-gold hover:text-ink"
          aria-label="Previous testimonial"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <div className="flex items-center gap-2">
          {items.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setIndex(i)}
              aria-label={`Testimonial ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === index ? "w-7 bg-gold" : "w-1.5 bg-ink/20 hover:bg-ink/40"
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => setIndex((i) => (i + 1) % items.length)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink/60 transition hover:border-gold hover:text-ink"
          aria-label="Next testimonial"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
