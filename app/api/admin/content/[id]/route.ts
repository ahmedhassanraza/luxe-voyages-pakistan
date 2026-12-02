import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { testimonialSchema, offerSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const body = await req.json();
    const kind = String(body.kind ?? "");

    if (kind === "testimonial") {
      const data = testimonialSchema.partial().parse(body);
      const updated = await prisma.testimonial.update({ where: { id }, data });
      return ok(updated);
    }
    if (kind === "offer") {
      const data = offerSchema.partial().parse(body);
      const updated = await prisma.offer.update({ where: { id }, data });
      return ok(updated);
    }
    if (kind === "content") {
      const entries: { key: string; value: string }[] = Array.isArray(body.entries) ? body.entries : [];
      for (const entry of entries) {
        await prisma.siteContent.upsert({
          where: { key: entry.key },
          update: { value: entry.value },
          create: { key: entry.key, value: entry.value },
        });
      }
      return ok({ updated: entries.length });
    }
    return fail("Unknown content type", 400);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const kind = new URL(req.url).searchParams.get("kind");
    if (kind === "testimonial") {
      await prisma.testimonial.delete({ where: { id } });
      return ok({ deleted: true });
    }
    if (kind === "offer") {
      await prisma.offer.delete({ where: { id } });
      return ok({ deleted: true });
    }
    return fail("Unknown content type", 400);
  } catch (error) {
    return handleError(error);
  }
}
