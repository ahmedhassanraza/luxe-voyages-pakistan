import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);
    const { id } = await params;
    if (id === admin.id) return fail("You cannot suspend your own account.", 422);
    const body = await req.json();
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return fail("Customer not found", 404);
    const updated = await prisma.user.update({
      where: { id },
      data: { active: Boolean(body.active) },
      select: { id: true, name: true, active: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
