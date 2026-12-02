import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  DestinationsManager,
  type AdminDestination,
} from "@/components/admin/destinations-manager";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage() {
  await requireAdmin();

  const destinations = await prisma.destination.findMany({
    include: { _count: { select: { packages: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const rows: AdminDestination[] = destinations.map((d) => ({
    id: d.id,
    name: d.name,
    slug: d.slug,
    country: d.country,
    region: d.region,
    category: d.category,
    tagline: d.tagline,
    description: d.description,
    longDescription: d.longDescription,
    heroImage: d.heroImage,
    image: d.image,
    gallery: d.gallery,
    highlights: d.highlights,
    bestTimeToVisit: d.bestTimeToVisit,
    language: d.language,
    currency: d.currency,
    rating: d.rating,
    featured: d.featured,
    published: d.published,
    sortOrder: d.sortOrder,
    packageCount: d._count.packages,
  }));

  const published = rows.filter((d) => d.published).length;
  const featured = rows.filter((d) => d.featured).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The collection</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">
          Destinations
        </h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {rows.length} destinations · {published} published · {featured} featured on the homepage.
        </p>
      </div>

      <DestinationsManager destinations={rows} />
    </div>
  );
}
