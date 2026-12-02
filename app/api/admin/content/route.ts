import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { testimonialSchema, offerSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const body = await req.json();
    const kind = String(body.kind ?? "");

    if (kind === "testimonial") {
      const data = testimonialSchema.parse(body);
      const created = await prisma.testimonial.create({
        data: { ...data, tripName: data.tripName || null },
      });
      return ok(created, { status: 201 });
    }
    if (kind === "offer") {
      const data = offerSchema.parse(body);
      const created = await prisma.offer.create({ data });
      return ok(created, { status: 201 });
    }
    return fail("Unknown content type", 400);
  } catch (error) {
    return handleError(error);
  }
}
