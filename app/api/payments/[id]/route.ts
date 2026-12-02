import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const { id } = await params;
    const body = await req.json();
    const action = String(body.action ?? "");

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { booking: { include: { package: true } } },
    });
    if (!payment) return fail("Payment not found", 404);

    const isAdmin = user.role === "ADMIN";
    if (!isAdmin && payment.booking.userId !== user.id) return fail("Not authorised", 403);

    if (action === "pay") {
      if (payment.status === "PAID") return fail("This invoice is already paid.", 422);
      const updated = await prisma.$transaction(async (tx) => {
        const p = await tx.payment.update({
          where: { id },
          data: { status: "PAID", paidAt: new Date(), method: body.method || payment.method },
        });
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { paymentStatus: "PAID" },
        });
        await tx.notification.create({
          data: {
            userId: payment.booking.userId,
            title: "Payment received",
            message: `We've received your payment for ${payment.booking.package.title}. Invoice ${payment.invoiceNo} is ready.`,
            type: "PAYMENT",
            link: "/dashboard/payments",
          },
        });
        return p;
      });
      return ok(updated);
    }

    if (action === "refund") {
      if (!isAdmin) return fail("Only the concierge team can issue refunds.", 403);
      if (payment.status !== "PAID") return fail("Only paid invoices can be refunded.", 422);
      const amount = Number(body.amount ?? payment.amount);
      if (!Number.isFinite(amount) || amount <= 0 || amount > payment.amount) {
        return fail("Enter a valid refund amount.", 422);
      }
      const updated = await prisma.$transaction(async (tx) => {
        const p = await tx.payment.update({
          where: { id },
          data: { status: "REFUNDED", refundedAt: new Date(), refundAmount: amount },
        });
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { paymentStatus: "REFUNDED" },
        });
        await tx.notification.create({
          data: {
            userId: payment.booking.userId,
            title: "Refund processed",
            message: `A refund of $${amount.toFixed(0)} has been issued for invoice ${payment.invoiceNo}. Please allow 5–10 working days.`,
            type: "PAYMENT",
            link: "/dashboard/payments",
          },
        });
        return p;
      });
      return ok(updated);
    }

    return fail("Unknown action", 400);
  } catch (error) {
    return handleError(error);
  }
}
