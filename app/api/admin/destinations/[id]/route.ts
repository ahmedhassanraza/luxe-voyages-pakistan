import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { destinationSchema } from "@/lib/validations";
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
    const data = destinationSchema.parse(await req.json());
    const existing = await prisma.destination.findUnique({ where: { id } });
    if (!existing) return fail("Destination not found", 404);

    const slug = slugify(data.slug || data.name);
    if (slug !== existing.slug) {
      const conflict = await prisma.destination.findUnique({ where: { slug } });
      if (conflict) return fail("Another destination already uses that slug.", 409);
    }

    const destination = await prisma.destination.update({
      where: { id },
      data: {
        ...data,
        slug,
        gallery: normaliseList(data.gallery),
        highlights: normaliseList(data.highlights),
      },
    });
    return ok(destination);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const count = await prisma.tourPackage.count({ where: { destinationId: id } });
    if (count > 0) {
      return fail(
        `This destination has ${count} journey${count === 1 ? "" : "s"}. Move or delete them first.`,
        409
      );
    }
    await prisma.destination.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
