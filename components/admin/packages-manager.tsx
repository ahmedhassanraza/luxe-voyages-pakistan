"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  CalendarDays,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { ImageField } from "@/components/admin/image-field";
import { SmartImage } from "@/components/ui/smart-image";
import { packageSchema, type PackageInput } from "@/lib/validations";
import { formatCurrency, parseList } from "@/lib/utils";

export type AdminPackage = {
  id: string;
  title: string;
  slug: string;
  destinationId: string;
  destinationName: string;
  summary: string;
  description: string;
  durationDays: number;
  durationNights: number;
  price: number;
  oldPrice: number | null;
  category: string;
  style: string;
  maxTravelers: number;
  accommodation: string;
  departureCity: string;
  image: string;
  gallery: string;
  included: string;
  excluded: string;
  highlights: string;
  availableDates: string;
  featured: boolean;
  status: string;
  bookingCount: number;
  itinerary: {
    day: number;
    title: string;
    description: string;
    meals: string;
    accommodation: string;
  }[];
};

const packageCategories = [
  "Island escape",
  "Private island",
  "Cultural immersion",
  "Wildlife safari",
  "Expedition",
  "Alpine retreat",
  "City & desert",
  "Desert expedition",
];

function toFormValues(p?: AdminPackage | null): PackageInput {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    destinationId: p?.destinationId ?? "",
    summary: p?.summary ?? "",
    description: p?.description ?? "",
    durationDays: p?.durationDays ?? 7,
    durationNights: p?.durationNights ?? 6,
    price: p?.price ?? 0,
    oldPrice: p?.oldPrice ?? null,
    category: p?.category ?? "Cultural immersion",
    style: p?.style ?? "Private journey",
    maxTravelers: p?.maxTravelers ?? 12,
    accommodation: p?.accommodation ?? "",
    departureCity: p?.departureCity ?? "",
    image: p?.image ?? "",
    gallery: p ? parseList(p.gallery).join("\n") : "",
    included: p ? parseList(p.included).join("\n") : "",
    excluded: p ? parseList(p.excluded).join("\n") : "",
    highlights: p ? parseList(p.highlights).join("\n") : "",
    availableDates: p ? parseList(p.availableDates).join("\n") : "",
    itinerary: p?.itinerary?.length
      ? p.itinerary.map((d) => ({
          day: d.day,
          title: d.title,
          description: d.description,
          meals: d.meals ?? "",
          accommodation: d.accommodation ?? "",
        }))
      : [{ day: 1, title: "", description: "", meals: "", accommodation: "" }],
    featured: p?.featured ?? false,
    status: (p?.status as PackageInput["status"]) ?? "ACTIVE",
  };
}

export function PackagesManager({
  packages,
  destinations,
}: {
  packages: AdminPackage[];
  destinations: { id: string; name: string; country: string }[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPackage | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PackageInput>({
    resolver: zodResolver(packageSchema),
    defaultValues: toFormValues(),
  });

  const { fields, append, remove } = useFieldArray({ control, name: "itinerary" });
  const image = watch("image");

  const filtered = packages.filter((p) => {
    const q = query.toLowerCase().trim();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.destinationName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  function startCreate() {
    setEditing(null);
    reset(toFormValues());
    setOpen(true);
  }

  function startEdit(p: AdminPackage) {
    setEditing(p);
    reset(toFormValues(p));
    setOpen(true);
  }

  async function onSubmit(values: PackageInput) {
    try {
      const payload = {
        ...values,
        slug: values.slug?.trim() || undefined,
        oldPrice: values.oldPrice && values.oldPrice > 0 ? values.oldPrice : null,
      };
      const res = await fetch(editing ? `/api/admin/packages/${editing.id}` : "/api/admin/packages", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save journey");
      toast({
        title: editing ? "Journey updated" : "Journey created",
        description: `${values.title} saved successfully.`,
      });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, tone: "error" });
    }
  }

  async function removePackage(p: AdminPackage) {
    const message =
      p.bookingCount > 0
        ? `${p.title} has ${p.bookingCount} booking(s) and will be archived rather than deleted. Continue?`
        : `Delete ${p.title}? This cannot be undone.`;
    if (!window.confirm(message)) return;
    setBusy(p.id);
    try {
      const res = await fetch(`/api/admin/packages/${p.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to delete journey");
      toast({
        title: json.data?.archived ? "Journey archived" : "Journey deleted",
        description: json.data?.archived
          ? "Existing bookings are preserved; it is hidden from the website."
          : undefined,
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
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
            placeholder="Search journeys…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
        <button onClick={startCreate} className="btn-dark btn-sm">
          <Plus className="h-3.5 w-3.5" /> New journey
        </button>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Journey</th>
                <th>Destination</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Bookings</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[2px]">
                        <SmartImage src={p.image} alt={p.title} sizes="56px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-[11.5px] font-medium text-ink">
                          {p.title}
                          {p.featured ? <Star className="h-2.5 w-2.5 fill-gold text-gold" /> : null}
                        </p>
                        <p className="text-[9.5px] text-ink/35">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="flex items-center gap-1 text-[10.5px] text-ink/60">
                      <MapPin className="h-3 w-3 text-gold" /> {p.destinationName}
                    </p>
                  </td>
                  <td className="text-[10.5px] text-ink/55">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" /> {p.durationDays}d / {p.durationNights}n
                    </span>
                  </td>
                  <td>
                    <p className="text-[11.5px] font-medium text-ink">{formatCurrency(p.price)}</p>
                    {p.oldPrice ? (
                      <p className="text-[9px] text-ink/30 line-through">{formatCurrency(p.oldPrice)}</p>
                    ) : null}
                  </td>
                  <td>
                    <span className="flex items-center gap-1 text-[10.5px] text-ink/55">
                      <Users className="h-3 w-3" /> {p.bookingCount}
                    </span>
                  </td>
                  <td><Badge status={p.status} /></td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => startEdit(p)}
                        className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-sand hover:text-ink"
                        aria-label={`Edit ${p.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => removePackage(p)}
                        disabled={busy === p.id}
                        className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        aria-label={`Delete ${p.title}`}
                      >
                        {busy === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <a
                        href={`/packages/${p.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-sand hover:text-ink"
                        aria-label="View on site"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[11.5px] text-ink/40">
                    No journeys found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.title}` : "New journey"}
        description="Full itinerary, pricing and imagery — everything the public page needs."
        wide
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Title</label>
              <input {...register("title")} className="input" placeholder="Kyoto in Autumn" />
              {errors.title ? <p className="mt-1 text-[10px] text-rose-600">{errors.title.message}</p> : null}
            </div>
            <div>
              <label className="label">Slug</label>
              <input {...register("slug")} className="input" placeholder="kyoto-in-autumn" />
            </div>
            <div>
              <label className="label">Destination</label>
              <select {...register("destinationId")} className="input cursor-pointer">
                <option value="">Select a destination…</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
              {errors.destinationId ? (
                <p className="mt-1 text-[10px] text-rose-600">{errors.destinationId.message}</p>
              ) : null}
            </div>
            <div>
              <label className="label">Category</label>
              <select {...register("category")} className="input cursor-pointer">
                {packageCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Style</label>
              <input {...register("style")} className="input" placeholder="Private journey" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Summary</label>
              <textarea {...register("summary")} rows={2} className="input resize-none" />
              {errors.summary ? <p className="mt-1 text-[10px] text-rose-600">{errors.summary.message}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea {...register("description")} rows={4} className="input resize-none" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Days</label>
              <input type="number" {...register("durationDays")} className="input" />
            </div>
            <div>
              <label className="label">Nights</label>
              <input type="number" {...register("durationNights")} className="input" />
            </div>
            <div>
              <label className="label">Max travellers</label>
              <input type="number" {...register("maxTravelers")} className="input" />
            </div>
            <div>
              <label className="label">Price (per person)</label>
              <input type="number" {...register("price")} className="input" />
              {errors.price ? <p className="mt-1 text-[10px] text-rose-600">{errors.price.message}</p> : null}
            </div>
            <div>
              <label className="label">Original price</label>
              <input type="number" {...register("oldPrice")} className="input" placeholder="Optional" />
            </div>
            <div>
              <label className="label">Status</label>
              <select {...register("status")} className="input cursor-pointer">
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div>
              <label className="label">Departure city</label>
              <input {...register("departureCity")} className="input" placeholder="San Francisco" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Accommodation</label>
              <input {...register("accommodation")} className="input" placeholder="Four Seasons Kyoto" />
            </div>
          </div>

          <ImageField
            label="Lead image"
            value={image}
            onChange={(v) => setValue("image", v, { shouldValidate: true })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Gallery URLs (one per line)</label>
              <textarea {...register("gallery")} rows={3} className="input resize-none text-[11px]" />
            </div>
            <div>
              <label className="label">Highlights (one per line)</label>
              <textarea {...register("highlights")} rows={3} className="input resize-none text-[11px]" />
            </div>
            <div>
              <label className="label">Included (one per line)</label>
              <textarea {...register("included")} rows={3} className="input resize-none text-[11px]" />
            </div>
            <div>
              <label className="label">Excluded (one per line)</label>
              <textarea {...register("excluded")} rows={3} className="input resize-none text-[11px]" />
            </div>
          </div>

          <div>
            <label className="label">Available dates (ISO, one per line)</label>
            <textarea
              {...register("availableDates")}
              rows={3}
              className="input resize-none text-[11px]"
              placeholder={"2026-04-12\n2026-05-10"}
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="label mb-0">Itinerary</label>
              <button
                type="button"
                onClick={() =>
                  append({
                    day: fields.length + 1,
                    title: "",
                    description: "",
                    meals: "",
                    accommodation: "",
                  })
                }
                className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest"
              >
                <Plus className="h-3 w-3" /> Add day
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {fields.map((field, i) => (
                <div key={field.id} className="rounded-[3px] border border-line p-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand font-display text-[9px] text-forest">
                      {i + 1}
                    </span>
                    <input
                      {...register(`itinerary.${i}.day`, { valueAsNumber: true })}
                      type="number"
                      className="input h-8 w-14 text-[10px]"
                      aria-label="Day number"
                    />
                    <input
                      {...register(`itinerary.${i}.title`)}
                      className="input h-8 flex-1 text-[11px]"
                      placeholder="Day title"
                    />
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-ink/35 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remove day"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <textarea
                    {...register(`itinerary.${i}.description`)}
                    rows={2}
                    className="input mt-2 resize-none text-[11px]"
                    placeholder="What happens on this day"
                  />
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <input
                      {...register(`itinerary.${i}.meals`)}
                      className="input h-8 text-[10px]"
                      placeholder="Meals (B, L, D)"
                    />
                    <input
                      {...register(`itinerary.${i}.accommodation`)}
                      className="input h-8 text-[10px]"
                      placeholder="Accommodation"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-line px-3 py-2.5">
            <input type="checkbox" {...register("featured")} className="h-4 w-4 accent-[#C6A15B]" />
            <span className="text-[10.5px] text-ink/60">Feature on the homepage</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-gold">
              {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Create journey"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
