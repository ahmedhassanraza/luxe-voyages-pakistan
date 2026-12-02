import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validations";
import { handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const data = newsletterSchema.parse(await req.json());
    const email = data.email.toLowerCase().trim();
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { status: "ACTIVE", ...(data.name ? { name: data.name } : {}) },
      create: { email, name: data.name || null },
    });
    return ok({ id: subscriber.id }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
