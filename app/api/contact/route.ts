import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { contactSchema } from "@/lib/validations";
import { handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const data = contactSchema.parse(await req.json());
    const user = await apiUser();
    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
        type: data.type,
        userId: user?.id ?? null,
      },
    });

    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "We've received your note",
          message: "A travel designer will reply within one working day.",
          type: "INFO",
          link: "/dashboard/support",
        },
      });
    }

    return ok({ id: inquiry.id }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
