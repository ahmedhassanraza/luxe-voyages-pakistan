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
    /* not JSON — treat as newline separated */
  }
  return JSON.stringify(
    value
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
  );
}

export async function POST(req: NextRequest) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const data = destinationSchema.parse(await req.json());
    const slug = slugify(data.slug || data.name);
    const exists = await prisma.destination.findUnique({ where: { slug } });
    if (exists) return fail("A destination with that slug already exists.", 409);

    const destination = await prisma.destination.create({
      data: {
        ...data,
        slug,
        gallery: normaliseList(data.gallery),
        highlights: normaliseList(data.highlights),
      },
    });
    return ok(destination, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
