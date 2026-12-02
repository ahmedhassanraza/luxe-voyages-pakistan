import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return fail("Not authenticated", 401);
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      package: { include: { destination: true } },
      payment: true,
      travelersList: true,
      user: { select: { name: true, email: true, phone: true, country: true } },
    },
  });
  if (!booking) return fail("Booking not found", 404);
  if (user.role !== "ADMIN" && booking.userId !== user.id) return fail("Not authorised", 403);
  return ok(booking);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await apiUser();
    if (!user) return fail("Not authenticated", 401);
    const { id } = await params;
    const body = await req.json();
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { package: true, payment: true },
    });
    if (!booking) return fail("Booking not found", 404);

    const isAdmin = user.role === "ADMIN";
    if (!isAdmin && booking.userId !== user.id) return fail("Not authorised", 403);

    const action = String(body.action ?? "");

    if (action === "request-cancellation") {
      if (isAdmin) return fail("Use the status action to cancel on behalf of a guest.", 400);
      if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
        return fail("This booking can no longer be cancelled online. Please contact us.", 422);
      }
      const reason = String(body.reason ?? "").slice(0, 600);
      const updated = await prisma.$transaction(async (tx) => {
        const b = await tx.booking.update({
          where: { id },
          data: { status: "CANCELLATION_REQUESTED", cancellationReason: reason || "Cancellation requested by guest" },
        });
        await tx.contactInquiry.create({
          data: {
            name: user.name,
            email: user.email,
            subject: `Cancellation request · ${booking.reference}`,
            message: reason || `Guest requested cancellation of booking ${booking.reference}.`,
            type: "CANCELLATION",
            userId: user.id,
          },
        });
        await tx.notification.create({
          data: {
            userId: user.id,
            title: "Cancellation request received",
            message: "Our team will review your request and respond within one working day.",
            type: "BOOKING",
            link: `/dashboard/bookings/${id}`,
          },
        });
        return b;
      });
      return ok(updated);
    }

    if (!isAdmin) return fail("Not authorised", 403);

    if (action === "status") {
      const status = String(body.status ?? "");
      const allowed = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "CANCELLATION_REQUESTED"];
      if (!allowed.includes(status)) return fail("Invalid status", 422);

      const updated = await prisma.$transaction(async (tx) => {
        const b = await tx.booking.update({
          where: { id },
          data: {
            status,
            cancelledAt: status === "CANCELLED" ? new Date() : booking.cancelledAt,
            cancellationReason:
              status === "CANCELLED" ? body.reason || booking.cancellationReason || "Cancelled by concierge" : booking.cancellationReason,
          },
        });
        if (status === "CANCELLED" && booking.payment && booking.payment.status === "PAID") {
          await tx.payment.update({
            where: { id: booking.payment.id },
            data: { status: "REFUNDED", refundedAt: new Date(), refundAmount: booking.payment.amount },
          });
          await tx.booking.update({ where: { id }, data: { paymentStatus: "REFUNDED" } });
        }
        await tx.notification.create({
          data: {
            userId: booking.userId,
            title: `Booking ${status === "CONFIRMED" ? "confirmed" : status.toLowerCase()}`,
            message:
              status === "CONFIRMED"
                ? `Your journey — ${booking.package.title} — is confirmed. We'll be in touch with the finer details.`
                : status === "CANCELLED"
                  ? `Your booking ${booking.reference} has been cancelled. Any eligible refund has been processed.`
                  : `Your booking ${booking.reference} is now ${status.toLowerCase()}.`,
            type: "BOOKING",
            link: `/dashboard/bookings/${id}`,
          },
        });
        return b;
      });
      return ok(updated);
    }

    return fail("Unknown action", 400);
  } catch (error) {
    return handleError(error);
  }
}
