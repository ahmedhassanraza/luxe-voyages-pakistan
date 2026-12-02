import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { resetSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { token, password } = resetSchema.parse(await req.json());
    const record = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!record || record.used || record.expiresAt < new Date()) {
      return fail("This reset link is invalid or has expired. Please request a new one.", 400);
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash: await hashPassword(password) },
      }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { used: true } }),
      prisma.passwordResetToken.deleteMany({
        where: { userId: record.userId, id: { not: record.id } },
      }),
      prisma.notification.create({
        data: {
          userId: record.userId,
          title: "Your password was changed",
          message: "If this wasn't you, contact our concierge team immediately.",
          type: "INFO",
        },
      }),
    ]);

    return ok({ reset: true });
  } catch (error) {
    return handleError(error);
  }
}
