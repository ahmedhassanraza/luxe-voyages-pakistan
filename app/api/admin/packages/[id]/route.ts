import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { packageSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";
import { slugify } from "@/lib/utils";

function normaliseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return JSON.stringify(parsed);
  } catch {
    /* newline separated */
  }
  return JSON.stringify(value.split("\n").map((v) => v.trim()).filter(Boolean));
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const data = packageSchema.parse(await req.json());
    const existing = await prisma.tourPackage.findUnique({ where: { id } });
    if (!existing) return fail("Journey not found", 404);

    const slug = slugify(data.slug || data.title);
    if (slug !== existing.slug && (await prisma.tourPackage.findUnique({ where: { slug } }))) {
      return fail("Another journey already uses that slug.", 409);
    }
    const gallery = JSON.parse(normaliseList(data.gallery));

    const pkg = await prisma.$transaction(async (tx) => {
      await tx.packageImage.deleteMany({ where: { packageId: id } });
      await tx.itineraryDay.deleteMany({ where: { packageId: id } });
      return tx.tourPackage.update({
        where: { id },
        data: {
          ...data,
          slug,
          gallery: normaliseList(data.gallery),
          included: normaliseList(data.included),
          excluded: normaliseList(data.excluded),
          highlights: normaliseList(data.highlights),
          availableDates: normaliseList(data.availableDates),
          images: {
            create: gallery.slice(1).map((url: string, i: number) => ({
              url,
              caption: `${data.title} — ${i + 1}`,
              sortOrder: i,
            })),
          },
          itinerary: {
            create: data.itinerary.map((d) => ({
              ...d,
              meals: d.meals || null,
              accommodation: d.accommodation || null,
            })),
          },
        },
      });
    });
    return ok(pkg);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const bookings = await prisma.booking.count({ where: { packageId: id } });
    if (bookings > 0) {
      const archived = await prisma.tourPackage.update({ where: { id }, data: { status: "ARCHIVED" } });
      return ok({ archived: true, package: archived });
    }
    await prisma.tourPackage.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
