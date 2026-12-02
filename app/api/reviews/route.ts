import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Please sign in to leave a review.", 401);
    const data = reviewSchema.parse(await req.json());
    const pkg = await prisma.tourPackage.findUnique({ where: { id: data.packageId } });
    if (!pkg) return fail("Journey not found.", 404);

    const existing = await prisma.review.findUnique({
      where: { userId_packageId: { userId: user.id, packageId: data.packageId } },
    });

    const review = await prisma.review.upsert({
      where: { userId_packageId: { userId: user.id, packageId: data.packageId } },
      update: {
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
        status: "PUBLISHED",
      },
      create: {
        userId: user.id,
        packageId: data.packageId,
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
      },
    });

    if (!existing) {
      await prisma.tourPackage.update({
        where: { id: data.packageId },
        data: { reviewCount: { increment: 1 } },
      });
    }

    return ok(review, { status: existing ? 200 : 201 });
  } catch (error) {
    return handleError(error);
  }
}
