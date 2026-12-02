import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const smokeBooking = await prisma.booking.findUnique({
    where: { reference: "LV-US4LJR" },
  });
  if (smokeBooking) {
    await prisma.payment.deleteMany({ where: { bookingId: smokeBooking.id } });
    await prisma.booking.delete({ where: { id: smokeBooking.id } });
    console.log("Deleted smoke booking + payment");
  }

  const smokeInquiry = await prisma.contactInquiry.findFirst({
    where: { subject: "Smoke test enquiry" },
  });
  if (smokeInquiry) {
    await prisma.contactInquiry.delete({ where: { id: smokeInquiry.id } });
    console.log("Deleted smoke inquiry");
  }

  const smokeReview = await prisma.review.findFirst({ where: { title: "Smoke test review" } });
  if (smokeReview) {
    await prisma.review.delete({ where: { id: smokeReview.id } });
    console.log("Deleted smoke review");
  }

  const smokeSubscriber = await prisma.newsletterSubscriber.findUnique({
    where: { email: "smoke@example.com" },
  });
  if (smokeSubscriber) {
    await prisma.newsletterSubscriber.delete({ where: { id: smokeSubscriber.id } });
    console.log("Deleted smoke subscriber");
  }

  const dest = await prisma.destination.findUnique({ where: { slug: "smoke-test-isle" } });
  if (dest) {
    await prisma.destination.delete({ where: { id: dest.id } });
    console.log("Deleted smoke destination");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
