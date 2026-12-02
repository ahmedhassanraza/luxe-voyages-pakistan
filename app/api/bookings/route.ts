import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/auth";
import { bookingSchema } from "@/lib/validations";
import { fail, handleError, ok } from "@/lib/api";
import { bookingReference } from "@/lib/utils";

export async function GET() {
  const user = await apiUser();
  if (!user) return fail("Please sign in to view your bookings.", 401);
  const bookings = await prisma.booking.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: { package: { include: { destination: true } }, payment: true, travelersList: true },
    orderBy: { createdAt: "desc" },
  });
  return ok(bookings);
}

export async function POST(req: NextRequest) {
  try {
    const user = await apiUser();
    if (!user) return fail("Please sign in to reserve a journey.", 401);

    const data = bookingSchema.parse(await req.json());
    const pkg = await prisma.tourPackage.findUnique({
      where: { id: data.packageId },
      include: { destination: true },
    });
    if (!pkg || pkg.status !== "ACTIVE") return fail("This journey is no longer available.", 404);

    const travelDate = new Date(data.travelDate);
    if (Number.isNaN(travelDate.getTime())) return fail("Please choose a valid departure date.");
    if (travelDate < new Date(new Date().toDateString())) return fail("Departure date must be in the future.");
    if (data.travelers > pkg.maxTravelers) {
      return fail(`This journey accepts up to ${pkg.maxTravelers} travellers.`, 422);
    }

    const total = pkg.price * data.travelers;
    const names = (data.travelerNames ?? []).filter(Boolean);
    if (names.length && names.length !== data.travelers) {
      return fail("Please provide a name for every traveller.", 422);
    }

    let reference = bookingReference();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.booking.findUnique({ where: { reference } });
      if (!exists) break;
      reference = bookingReference();
    }

    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          reference,
          userId: user.id,
          packageId: pkg.id,
          travelDate,
          returnDate: new Date(travelDate.getTime() + pkg.durationDays * 86_400_000),
          travelers: data.travelers,
          rooms: data.rooms,
          totalAmount: total,
          status: "PENDING",
          paymentStatus: "UNPAID",
          specialRequests: data.specialRequests || null,
          travelersList: {
            create: Array.from({ length: data.travelers }).map((_, i) => ({
              fullName: names[i] || (i === 0 ? user.name : `Guest ${i + 1}`),
            })),
          },
          payment: {
            create: {
              invoiceNo: `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-7)}`,
              amount: total,
              method: data.paymentMethod,
              status: "PENDING",
              transactionRef: `TXN-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 9999)}`,
            },
          },
        },
        include: { payment: true },
      });

      await tx.notification.create({
        data: {
          userId: user.id,
          title: `Reservation received — ${pkg.title}`,
          message: `Reference ${created.reference}. Your designer will confirm availability within one working day.`,
          type: "BOOKING",
          link: `/dashboard/bookings/${created.id}`,
        },
      });

      return created;
    });

    return ok(
      {
        id: booking.id,
        reference: booking.reference,
        total: booking.totalAmount,
        status: booking.status,
        invoiceNo: booking.payment?.invoiceNo,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
