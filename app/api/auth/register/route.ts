import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const data = registerSchema.parse(await req.json());
    const email = data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return fail("An account with this email already exists.", 409);

    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email,
        passwordHash: await hashPassword(data.password),
        phone: data.phone || null,
        role: "CUSTOMER",
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to Luxe Voyages",
        message:
          "Your account is ready. Save the places that call to you, and tell us when you would like to travel.",
        type: "INFO",
        link: "/destinations",
      },
    });

    await setSessionCookie({ sub: user.id, email: user.email, name: user.name, role: "CUSTOMER" });
    return ok({ id: user.id, name: user.name, email: user.email, role: user.role }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
