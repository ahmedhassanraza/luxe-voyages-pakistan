import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";

export async function PATCH(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const data = profileSchema.parse(await req.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        phone: data.phone || null,
        country: data.country || null,
        bio: data.bio || null,
      },
      select: { id: true, name: true, email: true, phone: true, country: true, bio: true, role: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
