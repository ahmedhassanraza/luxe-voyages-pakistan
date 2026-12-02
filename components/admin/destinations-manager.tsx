"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  Globe2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { useToast } from "@/components/ui/toast";
import { ImageField } from "@/components/admin/image-field";
import { destinationSchema, type DestinationInput } from "@/lib/validations";
import { SmartImage } from "@/components/ui/smart-image";
import { parseList } from "@/lib/utils";

export type AdminDestination = {
  id: string;
  name: string;
  slug: string;
  country: string;
  region: string;
  category: string;
  tagline: string;
  description: string;
  longDescription: string;
  heroImage: string;
  image: string;
  gallery: string;
  highlights: string;
  bestTimeToVisit: string;
  language: string;
  currency: string;
  rating: number;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  packageCount: number;
};

const regions = ["Europe", "Asia", "Africa", "Americas", "Oceania", "Middle East"];
const categories = ["Island", "Cultural", "Safari", "Expedition", "Alpine", "Desert", "City"];

function toFormValues(d?: AdminDestination | null): DestinationInput {
  return {
    name: d?.name ?? "",
    slug: d?.slug ?? "",
    country: d?.country ?? "",
    region: d?.region ?? "Europe",
    category: d?.category ?? "Cultural",
    tagline: d?.tagline ?? "",
    description: d?.description ?? "",
    longDescription: d?.longDescription ?? "",
    heroImage: d?.heroImage ?? "",
    image: d?.image ?? "",
    gallery: d ? parseList(d.gallery).join("\n") : "",
    highlights: d ? parseList(d.highlights).join("\n") : "",
    bestTimeToVisit: d?.bestTimeToVisit ?? "",
    language: d?.language ?? "English",
    currency: d?.currency ?? "USD",
    rating: d?.rating ?? 4.8,
    featured: d?.featured ?? false,
    published: d?.published ?? true,
    sortOrder: d?.sortOrder ?? 0,
  };
}

export function DestinationsManager({ destinations }: { destinations: AdminDestination[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDestination | null>(null);
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DestinationInput>({
    resolver: zodResolver(destinationSchema),
    defaultValues: toFormValues(),
  });

  const image = watch("image");
  const heroImage = watch("heroImage");

  const filtered = destinations.filter((d) => {
    const q = query.toLowerCase().trim();
    return (
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q)
    );
  });

  function startCreate() {
    setEditing(null);
    reset(toFormValues());
    setOpen(true);
  }

  function startEdit(d: AdminDestination) {
    setEditing(d);
    reset(toFormValues(d));
    setOpen(true);
  }

  async function onSubmit(values: DestinationInput) {
    try {
      const res = await fetch(
        editing ? `/api/admin/destinations/${editing.id}` : "/api/admin/destinations",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, slug: values.slug?.trim() || undefined }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save destination");
      toast({
        title: editing ? "Destination updated" : "Destination created",
        description: `${values.name} is now live on the website.`,
      });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, tone: "error" });
    }
  }

  async function remove(d: AdminDestination) {
    if (!window.confirm(`Delete ${d.name}? This cannot be undone.`)) return;
    setDeleting(d.id);
    try {
      const res = await fetch(`/api/admin/destinations/${d.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to delete destination");
      toast({ title: "Destination deleted" });
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: (err as Error).message, tone: "error" });
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destinations…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
        <button onClick={startCreate} className="btn-dark btn-sm">
          <Plus className="h-3.5 w-3.5" /> New destination
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="group overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper transition hover:border-gold/40 hover:shadow-soft"
          >
            <div className="relative h-36">
              <SmartImage src={d.image} alt={d.name} sizes="360px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[8px] uppercase tracking-[0.2em] text-gold-soft">
                  {d.region} · {d.category}
                </p>
                <h3 className="mt-0.5 font-display text-[21px] leading-tight text-white">{d.name}</h3>
                <p className="text-[10px] text-white/55">{d.country}</p>
              </div>
              <div className="absolute right-2 top-2 flex gap-1">
                {d.featured ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-ink">
                    <Star className="h-3 w-3 fill-current" />
                  </span>
                ) : null}
                {!d.published ? (
                  <span className="rounded-full bg-ink/70 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                    Draft
                  </span>
                ) : null}
              </div>
            </div>
            <div className="flex items-center justify-between p-3.5">
              <div className="flex items-center gap-3 text-[9.5px] text-ink/45">
                <span className="flex items-center gap-1">
                  <Globe2 className="h-3 w-3" /> {d.packageCount} journeys
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-gold text-gold" /> {d.rating.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startEdit(d)}
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-sand hover:text-ink"
                  aria-label={`Edit ${d.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => remove(d)}
                  disabled={deleting === d.id}
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                  aria-label={`Delete ${d.name}`}
                >
                  {deleting === d.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
                <a
                  href={`/destinations/${d.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-sand hover:text-ink"
                  aria-label="View on site"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-[4px] border border-dashed border-ink/15 p-12 text-center text-[11.5px] text-ink/40">
            No destinations found.
          </div>
        ) : null}
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.name}` : "New destination"}
        description="Changes appear on the public website immediately."
        wide
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input {...register("name")} className="input" placeholder="Kyoto" />
              {errors.name ? <p className="mt-1 text-[10px] text-rose-600">{errors.name.message}</p> : null}
            </div>
            <div>
              <label className="label">Slug</label>
              <input {...register("slug")} className="input" placeholder="kyoto" />
              <p className="mt-1 text-[9px] text-ink/30">Leave blank to generate from the name.</p>
            </div>
            <div>
              <label className="label">Country</label>
              <input {...register("country")} className="input" placeholder="Japan" />
              {errors.country ? <p className="mt-1 text-[10px] text-rose-600">{errors.country.message}</p> : null}
            </div>
            <div>
              <label className="label">Region</label>
              <select {...register("region")} className="input cursor-pointer">
                {regions.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select {...register("category")} className="input cursor-pointer">
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Best time to visit</label>
              <input {...register("bestTimeToVisit")} className="input" placeholder="March – May" />
            </div>
            <div>
              <label className="label">Language</label>
              <input {...register("language")} className="input" placeholder="Japanese" />
            </div>
            <div>
              <label className="label">Rating</label>
              <input type="number" step="0.1" min="0" max="5" {...register("rating")} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Tagline</label>
              <input {...register("tagline")} className="input" placeholder="A city of quiet ceremony" />
              {errors.tagline ? <p className="mt-1 text-[10px] text-rose-600">{errors.tagline.message}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Short description</label>
              <textarea {...register("description")} rows={2} className="input resize-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Long description</label>
              <textarea {...register("longDescription")} rows={4} className="input resize-none" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField
              label="Card image"
              value={image}
              onChange={(v) => setValue("image", v, { shouldValidate: true })}
            />
            <ImageField
              label="Hero image"
              value={heroImage}
              onChange={(v) => setValue("heroImage", v, { shouldValidate: true })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Gallery URLs (one per line)</label>
              <textarea {...register("gallery")} rows={3} className="input resize-none text-[11px]" />
            </div>
            <div>
              <label className="label">Highlights (one per line)</label>
              <textarea {...register("highlights")} rows={3} className="input resize-none text-[11px]" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-line px-3 py-2.5">
              <input type="checkbox" {...register("featured")} className="h-4 w-4 accent-[#C6A15B]" />
              <span className="text-[10.5px] text-ink/60">Featured</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-line px-3 py-2.5">
              <input type="checkbox" {...register("published")} className="h-4 w-4 accent-[#C6A15B]" />
              <span className="text-[10.5px] text-ink/60">Published</span>
            </label>
            <div>
              <input type="number" {...register("sortOrder")} className="input h-[42px]" placeholder="Sort order" />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-gold">
              {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Create destination"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
