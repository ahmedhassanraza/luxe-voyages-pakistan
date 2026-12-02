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
    if (!["NEW", "IN_PROGRESS", "RESOLVED"].includes(status)) return fail("Invalid status", 422);
    const updated = await prisma.contactInquiry.update({ where: { id }, data: { status } });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
