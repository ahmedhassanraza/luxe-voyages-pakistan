import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function GET() {
  const user = await apiUser();
  if (!user) return fail("Not authenticated", 401);
  const items = await prisma.wishlist.findMany({
    where: { userId: user.id },
    include: { destination: true, package: { include: { destination: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(items);
}

export async function POST(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Please sign in to save a journey.", 401);
    const { packageId, destinationId } = await req.json();
    if (!packageId && !destinationId) return fail("Nothing to save.", 422);

    if (packageId) {
      const exists = await prisma.wishlist.findFirst({ where: { userId: user.id, packageId } });
      if (exists) return ok(exists);
      const item = await prisma.wishlist.create({ data: { userId: user.id, packageId } });
      return ok(item, { status: 201 });
    }

    const exists = await prisma.wishlist.findFirst({ where: { userId: user.id, destinationId } });
    if (exists) return ok(exists);
    const item = await prisma.wishlist.create({ data: { userId: user.id, destinationId } });
    return ok(item, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const { packageId, destinationId } = await req.json();
    await prisma.wishlist.deleteMany({
      where: {
        userId: user.id,
        ...(packageId ? { packageId } : {}),
        ...(destinationId ? { destinationId } : {}),
      },
    });
    return ok({ removed: true });
  } catch (error) {
    return handleError(error);
  }
}
