import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ContentManager,
  type AdminTestimonial,
  type AdminOffer,
  type SiteEntry,
} from "@/components/admin/content-manager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdmin();

  const [testimonials, offers, entries] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.offer.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.siteContent.findMany({ orderBy: { key: "asc" } }),
  ]);

  const tRows: AdminTestimonial[] = testimonials.map((t) => ({
    id: t.id,
    name: t.name,
    location: t.location,
    quote: t.quote,
    tripName: t.tripName,
    rating: t.rating,
    featured: t.featured,
    createdAt: t.createdAt.toISOString(),
  }));

  const oRows: AdminOffer[] = offers.map((o) => ({
    id: o.id,
    title: o.title,
    subtitle: o.subtitle,
    description: o.description,
    badge: o.badge,
    discount: o.discount,
    image: o.image,
    ctaLabel: o.ctaLabel,
    ctaHref: o.ctaHref,
    active: o.active,
    expiresAt: o.expiresAt ? o.expiresAt.toISOString() : null,
  }));

  const sRows: SiteEntry[] = entries.map((e) => ({ id: e.id, key: e.key, value: e.value }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The voice</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">
          Website content
        </h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          Testimonials, seasonal offers and the words that appear across the site.
        </p>
      </div>

      <ContentManager testimonials={tRows} offers={oRows} entries={sRows} />
    </div>
  );
}
