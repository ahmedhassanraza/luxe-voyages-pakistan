import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    const body = await req.json();
    const status = String(body.status ?? "");
    if (!["ACTIVE", "UNSUBSCRIBED"].includes(status)) return fail("Invalid status", 422);
    const updated = await prisma.newsletterSubscriber.update({ where: { id }, data: { status } });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    await prisma.newsletterSubscriber.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
