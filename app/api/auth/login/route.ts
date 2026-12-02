import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const data = loginSchema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase().trim() } });
    if (!user) return fail("Email or password is incorrect.", 401);
    if (!user.active) return fail("This account has been suspended. Please contact us.", 403);

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) return fail("Email or password is incorrect.", 401);

    await setSessionCookie({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    });

    return ok({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    return handleError(error);
  }
}
