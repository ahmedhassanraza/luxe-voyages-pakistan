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

export async function POST(req: NextRequest) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const data = packageSchema.parse(await req.json());
    const slug = slugify(data.slug || data.title);
    if (await prisma.tourPackage.findUnique({ where: { slug } })) {
      return fail("A journey with that slug already exists.", 409);
    }
    const gallery = JSON.parse(normaliseList(data.gallery));

    const pkg = await prisma.tourPackage.create({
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
        itinerary: { create: data.itinerary.map((d) => ({ ...d, meals: d.meals || null, accommodation: d.accommodation || null })) },
      },
    });
    return ok(pkg, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
