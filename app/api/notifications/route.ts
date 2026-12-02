import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function GET() {
  const user = await apiUser();
  if (!user) return fail("Not authenticated", 401);
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return ok(notifications);
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const body = await req.json().catch(() => ({}));
    if (body.id) {
      await prisma.notification.updateMany({
        where: { id: String(body.id), userId: user.id },
        data: { read: true },
      });
    } else {
      await prisma.notification.updateMany({ where: { userId: user.id }, data: { read: true } });
    }
    return ok({ updated: true });
  } catch (error) {
    return handleError(error);
  }
}
