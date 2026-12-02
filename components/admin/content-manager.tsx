"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  Quote,
  Save,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { useToast } from "@/components/ui/toast";
import { ImageField } from "@/components/admin/image-field";
import { SmartImage } from "@/components/ui/smart-image";
import { testimonialSchema, offerSchema } from "@/lib/validations";
import { formatDate } from "@/lib/utils";
import { z } from "zod";

export type AdminTestimonial = {
  id: string;
  name: string;
  location: string;
  quote: string;
  tripName: string | null;
  rating: number;
  featured: boolean;
  createdAt: string;
};

export type AdminOffer = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  discount: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  active: boolean;
  expiresAt: string | null;
};

export type SiteEntry = { id: string; key: string; value: string };

const tabs = [
  { key: "testimonials", label: "Testimonials" },
  { key: "offers", label: "Offers" },
  { key: "copy", label: "Site copy" },
] as const;

export function ContentManager({
  testimonials,
  offers,
  entries,
}: {
  testimonials: AdminTestimonial[];
  offers: AdminOffer[];
  entries: SiteEntry[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("testimonials");
  const [busy, setBusy] = useState<string | null>(null);

  // Testimonial drawer
  const [tOpen, setTOpen] = useState(false);
  const [tEditing, setTEditing] = useState<AdminTestimonial | null>(null);
  const tForm = useForm<z.infer<typeof testimonialSchema>>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: { name: "", location: "", quote: "", tripName: "", rating: 5, featured: true },
  });

  // Offer drawer
  const [oOpen, setOOpen] = useState(false);
  const [oEditing, setOEditing] = useState<AdminOffer | null>(null);
  const oForm = useForm<z.infer<typeof offerSchema>>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      badge: "",
      discount: "",
      image: "",
      ctaLabel: "View offer",
      ctaHref: "/packages",
      active: true,
    },
  });
  const offerImage = oForm.watch("image");

  // Site copy
  const [draft, setDraft] = useState<Record<string, string>>(
    Object.fromEntries(entries.map((e) => [e.key, e.value]))
  );
  const [savingCopy, setSavingCopy] = useState(false);

  function startTestimonial(t?: AdminTestimonial) {
    setTEditing(t ?? null);
    tForm.reset(
      t
        ? {
            name: t.name,
            location: t.location,
            quote: t.quote,
            tripName: t.tripName ?? "",
            rating: t.rating,
            featured: t.featured,
          }
        : { name: "", location: "", quote: "", tripName: "", rating: 5, featured: true }
    );
    setTOpen(true);
  }

  async function saveTestimonial(values: z.infer<typeof testimonialSchema>) {
    try {
      const res = await fetch(
        tEditing ? `/api/admin/content/${tEditing.id}` : "/api/admin/content",
        {
          method: tEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "testimonial", ...values }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save testimonial");
      toast({ title: tEditing ? "Testimonial updated" : "Testimonial added" });
      setTOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, tone: "error" });
    }
  }

  function startOffer(o?: AdminOffer) {
    setOEditing(o ?? null);
    oForm.reset(
      o
        ? {
            title: o.title,
            subtitle: o.subtitle,
            description: o.description,
            badge: o.badge,
            discount: o.discount,
            image: o.image,
            ctaLabel: o.ctaLabel,
            ctaHref: o.ctaHref,
            active: o.active,
          }
        : {
            title: "",
            subtitle: "",
            description: "",
            badge: "Limited",
            discount: "10%",
            image: "",
            ctaLabel: "View offer",
            ctaHref: "/packages",
            active: true,
          }
    );
    setOOpen(true);
  }

  async function saveOffer(values: z.infer<typeof offerSchema>) {
    try {
      const res = await fetch(oEditing ? `/api/admin/content/${oEditing.id}` : "/api/admin/content", {
        method: oEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "offer", ...values }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save offer");
      toast({ title: oEditing ? "Offer updated" : "Offer published" });
      setOOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, tone: "error" });
    }
  }

  async function removeItem(kind: "testimonial" | "offer", id: string) {
    if (!window.confirm(`Delete this ${kind}? This cannot be undone.`)) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/content/${id}?kind=${kind}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to delete");
      toast({ title: "Deleted" });
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function saveCopy() {
    setSavingCopy(true);
    try {
      const res = await fetch(`/api/admin/content/${entries[0]?.id ?? "copy"}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "content",
          entries: Object.entries(draft).map(([key, value]) => ({ key, value })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save site copy");
      toast({ title: "Site copy saved", description: "The website now uses the updated text." });
      router.refresh();
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, tone: "error" });
    } finally {
      setSavingCopy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-[3px] border border-ink/[0.07] bg-paper p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-[2px] px-3.5 py-2 text-[9.5px] font-medium uppercase tracking-[0.1em] transition ${
                tab === t.key ? "bg-ink text-cream" : "text-ink/50 hover:bg-sand hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "testimonials" ? (
          <button onClick={() => startTestimonial()} className="btn-dark btn-sm">
            <Plus className="h-3.5 w-3.5" /> New testimonial
          </button>
        ) : null}
        {tab === "offers" ? (
          <button onClick={() => startOffer()} className="btn-dark btn-sm">
            <Plus className="h-3.5 w-3.5" /> New offer
          </button>
        ) : null}
      </div>

      {tab === "testimonials" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${i < t.rating ? "fill-gold text-gold" : "text-ink/15"}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {!t.featured ? (
                    <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink/45">
                      Hidden
                    </span>
                  ) : null}
                  <button
                    onClick={() => startTestimonial(t)}
                    className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 hover:bg-sand hover:text-ink"
                    aria-label="Edit testimonial"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => removeItem("testimonial", t.id)}
                    disabled={busy === t.id}
                    className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    aria-label="Delete testimonial"
                  >
                    {busy === t.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <Quote className="mt-3 h-4 w-4 text-gold" />
              <p className="mt-1.5 line-clamp-4 font-display text-[16px] italic leading-snug text-ink/75">
                “{t.quote}”
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <div>
                  <p className="text-[11px] font-medium text-ink">{t.name}</p>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-ink/35">
                    {t.location}
                    {t.tripName ? ` · ${t.tripName}` : ""}
                  </p>
                </div>
                <p className="text-[9px] text-ink/25">{formatDate(t.createdAt)}</p>
              </div>
            </div>
          ))}
          {testimonials.length === 0 ? (
            <div className="col-span-full rounded-[4px] border border-dashed border-ink/15 p-12 text-center text-[11.5px] text-ink/40">
              No testimonials yet.
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "offers" ? (
        <div className="space-y-3">
          {offers.map((o) => (
            <div
              key={o.id}
              className="flex flex-col gap-4 rounded-[4px] border border-ink/[0.07] bg-paper p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-[3px] sm:h-20 sm:w-32">
                <SmartImage src={o.image} alt={o.title} sizes="128px" className="object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-ink">
                  {o.badge}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-display text-[18px] text-ink">{o.title}</p>
                  <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[8.5px] font-bold text-forest">
                    {o.discount}
                  </span>
                  {!o.active ? (
                    <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink/45">
                      Inactive
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 line-clamp-1 text-[10.5px] text-ink/45">{o.description}</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-ink/30">
                  CTA · {o.ctaLabel} → {o.ctaHref}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startOffer(o)}
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] text-ink/40 hover:bg-sand hover:text-ink"
                  aria-label="Edit offer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeItem("offer", o.id)}
                  disabled={busy === o.id}
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] text-ink/40 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                  aria-label="Delete offer"
                >
                  {busy === o.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
          {offers.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-ink/15 p-12 text-center text-[11.5px] text-ink/40">
              No offers yet.
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "copy" ? (
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-gold" />
            <h3 className="font-display text-[21px] text-ink">Global site copy</h3>
          </div>
          <p className="mt-1 text-[10.5px] text-ink/40">
            Shared copy used across the website. Keep it short and evocative.
          </p>
          <div className="mt-4 space-y-3">
            {entries.map((e) => (
              <div key={e.id}>
                <label className="label font-mono text-[9px] tracking-normal">{e.key}</label>
                <textarea
                  value={draft[e.key] ?? ""}
                  onChange={(ev) => setDraft((d) => ({ ...d, [e.key]: ev.target.value }))}
                  rows={e.key.includes("description") ? 3 : 1}
                  className="input resize-none text-[11.5px]"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button onClick={saveCopy} disabled={savingCopy} className="btn-gold">
              {savingCopy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save site copy
            </button>
          </div>
        </div>
      ) : null}

      <Drawer
        open={tOpen}
        onClose={() => setTOpen(false)}
        title={tEditing ? "Edit testimonial" : "New testimonial"}
        description="Shown in the homepage carousel when featured."
      >
        <form onSubmit={tForm.handleSubmit(saveTestimonial)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Guest name</label>
              <input {...tForm.register("name")} className="input" />
              {tForm.formState.errors.name ? (
                <p className="mt-1 text-[10px] text-rose-600">{tForm.formState.errors.name.message}</p>
              ) : null}
            </div>
            <div>
              <label className="label">Location</label>
              <input {...tForm.register("location")} className="input" placeholder="London, UK" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Journey</label>
              <input {...tForm.register("tripName")} className="input" placeholder="Kyoto in Autumn" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Quote</label>
              <textarea {...tForm.register("quote")} rows={4} className="input resize-none" />
              {tForm.formState.errors.quote ? (
                <p className="mt-1 text-[10px] text-rose-600">{tForm.formState.errors.quote.message}</p>
              ) : null}
            </div>
            <div>
              <label className="label">Rating</label>
              <select {...tForm.register("rating")} className="input cursor-pointer">
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} star{r === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-end rounded-[3px] border border-line px-3 py-2.5">
              <input type="checkbox" {...tForm.register("featured")} className="h-4 w-4 accent-[#C6A15B]" />
              <span className="text-[10.5px] text-ink/60">Show on website</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setTOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={tForm.formState.isSubmitting} className="btn-gold">
              {tForm.formState.isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Save testimonial
            </button>
          </div>
        </form>
      </Drawer>

      <Drawer
        open={oOpen}
        onClose={() => setOOpen(false)}
        title={oEditing ? "Edit offer" : "New offer"}
        description="Featured offers appear on the homepage and offers strip."
        wide
      >
        <form onSubmit={oForm.handleSubmit(saveOffer)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Title</label>
              <input {...oForm.register("title")} className="input" />
            </div>
            <div>
              <label className="label">Subtitle</label>
              <input {...oForm.register("subtitle")} className="input" />
            </div>
            <div>
              <label className="label">Badge</label>
              <input {...oForm.register("badge")} className="input" placeholder="Limited" />
            </div>
            <div>
              <label className="label">Discount label</label>
              <input {...oForm.register("discount")} className="input" placeholder="10% off" />
            </div>
            <div>
              <label className="label">CTA label</label>
              <input {...oForm.register("ctaLabel")} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">CTA link</label>
              <input {...oForm.register("ctaHref")} className="input" placeholder="/packages" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea {...oForm.register("description")} rows={3} className="input resize-none" />
            </div>
          </div>
          <ImageField
            label="Offer image"
            value={offerImage}
            onChange={(v) => oForm.setValue("image", v, { shouldValidate: true })}
          />
          <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-line px-3 py-2.5">
            <input type="checkbox" {...oForm.register("active")} className="h-4 w-4 accent-[#C6A15B]" />
            <span className="text-[10.5px] text-ink/60">Offer is live</span>
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setOOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={oForm.formState.isSubmitting} className="btn-gold">
              {oForm.formState.isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Save offer
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
