import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAdmin } from "@/lib/auth";

export const runtime = "nodejs";

function parseDate(value: string | null, endOfDay = false) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  if (endOfDay) d.setHours(23, 59, 59, 999);
  else d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET(req: NextRequest) {
  const admin = await apiAdmin();
  if (!admin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const from = parseDate(req.nextUrl.searchParams.get("from"));
  const to = parseDate(req.nextUrl.searchParams.get("to"), true);

  const bookings = await prisma.booking.findMany({
    where: {
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
    include: {
      user: { select: { name: true, email: true } },
      package: { include: { destination: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const header = [
    "Reference",
    "Booked",
    "Guest",
    "Email",
    "Journey",
    "Destination",
    "Travel date",
    "Travellers",
    "Rooms",
    "Total",
    "Booking status",
    "Payment status",
    "Invoice",
  ];

  const rows = bookings.map((b) => [
    b.reference,
    b.createdAt.toISOString().slice(0, 10),
    b.user.name,
    b.user.email,
    b.package.title,
    `${b.package.destination.name}, ${b.package.destination.country}`,
    b.travelDate.toISOString().slice(0, 10),
    String(b.travelers),
    String(b.rooms),
    b.totalAmount.toFixed(2),
    b.status,
    b.paymentStatus,
    b.payment?.invoiceNo ?? "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="luxe-voyages-report-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
