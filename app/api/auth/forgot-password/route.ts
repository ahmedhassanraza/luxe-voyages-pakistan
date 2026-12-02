import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { forgotSchema } from "@/lib/validations";
import { handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { email } = forgotSchema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

    // Always return the same response so the endpoint cannot enumerate accounts.
    if (!user) {
      return ok({ sent: true });
    }

    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const resetUrl = `${base}/reset-password?token=${token}`;

    if (process.env.RESEND_API_KEY) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "concierge@luxevoyages.com",
            to: user.email,
            subject: "Reset your Luxe Voyages password",
            html: `<p>Hello ${user.name},</p><p>We received a request to reset your password.</p><p><a href="${resetUrl}">Choose a new password</a> — this link expires in one hour.</p><p>If you did not ask for this, you can safely ignore the email.</p><p>— Luxe Voyages</p>`,
          }),
        });
        if (!res.ok) console.error("[email] Resend responded", res.status, await res.text());
      } catch (err) {
        console.error("[email] failed to send reset email", err);
      }
    } else {
      console.log(`[dev] Password reset link for ${user.email}: ${resetUrl}`);
    }

    return ok({
      sent: true,
      // Clearly-labelled development fallback so the flow is testable without email credentials.
      ...(process.env.NODE_ENV !== "production" ? { devResetUrl: resetUrl } : {}),
    });
  } catch (error) {
    return handleError(error);
  }
}
