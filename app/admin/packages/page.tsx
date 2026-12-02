import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PackagesManager, type AdminPackage } from "@/components/admin/packages-manager";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  await requireAdmin();

  const [packages, destinations] = await Promise.all([
    prisma.tourPackage.findMany({
      include: {
        destination: { select: { name: true } },
        itinerary: { orderBy: { day: "asc" } },
        _count: { select: { bookings: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.destination.findMany({
      select: { id: true, name: true, country: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const rows: AdminPackage[] = packages.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    destinationId: p.destinationId,
    destinationName: p.destination.name,
    summary: p.summary,
    description: p.description,
    durationDays: p.durationDays,
    durationNights: p.durationNights,
    price: p.price,
    oldPrice: p.oldPrice,
    category: p.category,
    style: p.style,
    maxTravelers: p.maxTravelers,
    accommodation: p.accommodation,
    departureCity: p.departureCity,
    image: p.image,
    gallery: p.gallery,
    included: p.included,
    excluded: p.excluded,
    highlights: p.highlights,
    availableDates: p.availableDates,
    featured: p.featured,
    status: p.status,
    bookingCount: p._count.bookings,
    itinerary: p.itinerary.map((d) => ({
      day: d.day,
      title: d.title,
      description: d.description,
      meals: d.meals ?? "",
      accommodation: d.accommodation ?? "",
    })),
  }));

  const active = rows.filter((p) => p.status === "ACTIVE").length;
  const featured = rows.filter((p) => p.featured).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">The collection</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">
          Tour packages
        </h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          {rows.length} journeys · {active} active · {featured} featured on the homepage.
        </p>
      </div>

      <PackagesManager packages={rows} destinations={destinations} />
    </div>
  );
}
