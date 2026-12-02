"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";

export function GalleryGrid({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const unique = Array.from(new Set(images.filter(Boolean)));

  if (!unique.length) return null;

  const move = (dir: number) =>
    setActive((i) => (i === null ? 0 : (i + dir + unique.length) % unique.length));

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {unique.slice(0, 6).map((src, i) => (
          <button
            key={`${src}-${i}`}
            onClick={() => setActive(i)}
            className={`group relative overflow-hidden rounded-[3px] ${
              i === 0 ? "col-span-2 aspect-[16/10] sm:col-span-2" : "aspect-square"
            }`}
            aria-label={`Open image ${i + 1} of ${title}`}
          >
            <SmartImage
              src={src}
              alt={`${title} gallery image ${i + 1}`}
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/15" />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active !== null ? (
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <button
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:text-white"
              onClick={() => setActive(null)}
              aria-label="Close gallery"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:border-gold hover:text-gold sm:left-8"
              onClick={(e) => {
                e.stopPropagation();
                move(-1);
              }}
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="relative h-[75vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <SmartImage src={unique[active]} alt={`${title} gallery image ${active + 1}`} sizes="90vw" className="object-contain" />
            </motion.div>
            <button
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:border-gold hover:text-gold sm:right-8"
              onClick={(e) => {
                e.stopPropagation();
                move(1);
              }}
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.24em] text-white/40">
              {active + 1} / {unique.length} · {title}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
