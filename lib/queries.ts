import { prisma } from "@/lib/prisma";

export async function getFeaturedDestinations(limit = 6) {
  return prisma.destination.findMany({
    where: { published: true, featured: true },
    orderBy: { sortOrder: "asc" },
    take: limit,
  });
}

export async function getFeaturedPackages(limit = 6) {
  return prisma.tourPackage.findMany({
    where: { status: "ACTIVE", featured: true },
    include: { destination: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getTestimonials(limit = 6) {
  return prisma.testimonial.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getActiveOffers(limit = 2) {
  return prisma.offer.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getSiteStats() {
  const [destinations, journeys, travellers, years] = await Promise.all([
    prisma.destination.count({ where: { published: true } }),
    prisma.tourPackage.count({ where: { status: "ACTIVE" } }),
    prisma.booking.count(),
    Promise.resolve(16),
  ]);
  return { destinations, journeys, travellers, years };
}

export async function listDestinations(opts: {
  q?: string;
  region?: string;
  category?: string;
  sort?: string;
} = {}) {
  const { q, region, category, sort } = opts;
  const orderBy =
    sort === "rating"
      ? { rating: "desc" as const }
      : sort === "name"
        ? { name: "asc" as const }
        : { sortOrder: "asc" as const };

  return prisma.destination.findMany({
    where: {
      published: true,
      ...(region ? { region } : {}),
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { country: { contains: q, mode: "insensitive" } },
              { region: { contains: q, mode: "insensitive" } },
              { tagline: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy,
  });
}

export async function getDestinationBySlug(slug: string) {
  return prisma.destination.findUnique({
    where: { slug },
    include: {
      packages: {
        where: { status: "ACTIVE" },
        include: { destination: true },
        orderBy: { price: "asc" },
      },
    },
  });
}

export async function getRelatedDestinations(slug: string, region: string, limit = 3) {
  return prisma.destination.findMany({
    where: { published: true, slug: { not: slug }, region },
    take: limit,
    orderBy: { rating: "desc" },
  });
}

export async function listPackages(opts: {
  q?: string;
  destination?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  month?: string;
  limit?: number;
} = {}) {
  const { q, destination, category, minPrice, maxPrice, sort, month, limit } = opts;
  const orderBy =
    sort === "price-asc"
      ? { price: "asc" as const }
      : sort === "price-desc"
        ? { price: "desc" as const }
        : sort === "rating"
          ? { rating: "desc" as const }
          : sort === "duration"
            ? { durationDays: "asc" as const }
            : { createdAt: "desc" as const };

  return prisma.tourPackage.findMany({
    where: {
      status: "ACTIVE",
      ...(destination ? { destination: { slug: destination } } : {}),
      ...(category ? { category } : {}),
      ...(month ? { availableDates: { contains: month } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
              { destination: { name: { contains: q, mode: "insensitive" } } },
              { destination: { country: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(minPrice || maxPrice
        ? {
            price: {
              ...(minPrice ? { gte: Number(minPrice) } : {}),
              ...(maxPrice ? { lte: Number(maxPrice) } : {}),
            },
          }
        : {}),
    },
    include: { destination: true },
    orderBy,
    take: limit,
  });
}

export async function getPackageBySlug(slug: string) {
  return prisma.tourPackage.findUnique({
    where: { slug },
    include: {
      destination: true,
      images: { orderBy: { sortOrder: "asc" } },
      itinerary: { orderBy: { day: "asc" } },
      reviews: {
        where: { status: "PUBLISHED" },
        include: { user: { select: { name: true, avatarUrl: true, country: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      },
    },
  });
}

export async function getRelatedPackages(slug: string, destinationId: string, limit = 3) {
  return prisma.tourPackage.findMany({
    where: { status: "ACTIVE", slug: { not: slug }, destinationId },
    include: { destination: true },
    take: limit,
    orderBy: { rating: "desc" },
  });
}

export async function getFilterOptions() {
  const [destinations, categories, regions] = await Promise.all([
    prisma.destination.findMany({
      where: { published: true },
      select: { slug: true, name: true, country: true },
      orderBy: { name: "asc" },
    }),
    prisma.tourPackage.findMany({
      where: { status: "ACTIVE" },
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.destination.findMany({
      where: { published: true },
      select: { region: true },
      distinct: ["region"],
      orderBy: { region: "asc" },
    }),
  ]);
  return {
    destinations,
    categories: categories.map((c) => c.category).filter(Boolean),
    regions: regions.map((r) => r.region).filter(Boolean),
  };
}

export async function getUserDashboardData(userId: string) {
  const [bookings, wishlist, notifications, payments] = await Promise.all([
    prisma.booking.findMany({
      where: { userId },
      include: { package: { include: { destination: true } }, payment: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.wishlist.findMany({
      where: { userId },
      include: {
        destination: true,
        package: { include: { destination: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.payment.findMany({
      where: { booking: { userId } },
      include: { booking: { include: { package: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalSpent = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    bookings,
    wishlist,
    notifications,
    payments,
    stats: {
      total: bookings.length,
      upcoming: bookings.filter((b) => ["PENDING", "CONFIRMED"].includes(b.status)).length,
      completed: bookings.filter((b) => b.status === "COMPLETED").length,
      cancelled: bookings.filter((b) => ["CANCELLED", "CANCELLATION_REQUESTED"].includes(b.status)).length,
      totalSpent,
      unread: notifications.filter((n) => !n.read).length,
      wishlist: wishlist.length,
    },
  };
}
