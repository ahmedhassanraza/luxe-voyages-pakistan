import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, hashPassword, verifyPassword } from "@/lib/auth";
import { passwordSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const data = passwordSchema.parse(await req.json());
    const record = await prisma.user.findUnique({ where: { id: user.id } });
    if (!record) return fail("Account not found", 404);
    const valid = await verifyPassword(data.currentPassword, record.passwordHash);
    if (!valid) return fail("Your current password is incorrect.", 422);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(data.newPassword) },
    });
    return ok({ updated: true });
  } catch (error) {
    return handleError(error);
  }
}
