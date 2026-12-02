import Link from "next/link";
import { LifeBuoy, Phone, Mail, Clock3, MessageSquare, PlusCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ContactForm } from "@/components/site/contact-form";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const faqs = [
  {
    q: "How do I change my travel dates?",
    a: "Message us with your booking reference at least 30 days before departure and we will do our best. Changes are subject to supplier availability and any fare difference.",
  },
  {
    q: "When is the balance due?",
    a: "A 20% deposit confirms your place; the balance is due 60 days before departure. You can pay it from the Payments page at any time.",
  },
  {
    q: "What happens if I need to cancel?",
    a: "Use the cancellation request button on your booking. Our team reviews each request individually against the booking terms and replies within one working day.",
  },
  {
    q: "Can you arrange flights and visas?",
    a: "We can arrange international flights, private aviation and visa support on request. Tell us your departure city and passport and we will advise.",
  },
  {
    q: "Is my payment protected?",
    a: "Yes. Client funds are held in a protected account and your booking is covered by our financial failure insurance.",
  },
];

export default async function SupportPage() {
  const user = await requireUser();
  const inquiries = await prisma.contactInquiry.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">We are here</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Your concierge</h2>
        <p className="mt-1.5 max-w-xl text-[12px] leading-relaxed text-ink/45">
          A real person, in your timezone. Ask anything — before you book, while you travel, or about a
          journey long past.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <Phone className="h-4 w-4 text-gold" />
          <p className="mt-2 text-[8.5px] uppercase tracking-[0.18em] text-ink/35">24/7 line</p>
          <a href="tel:+14155550148" className="mt-1 block text-[12px] font-medium text-ink">+1 (415) 555-0148</a>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <Mail className="h-4 w-4 text-gold" />
          <p className="mt-2 text-[8.5px] uppercase tracking-[0.18em] text-ink/35">Email</p>
          <a href="mailto:concierge@luxevoyages.com" className="mt-1 block truncate text-[12px] font-medium text-ink">
            concierge@luxevoyages.com
          </a>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <Clock3 className="h-4 w-4 text-gold" />
          <p className="mt-2 text-[8.5px] uppercase tracking-[0.18em] text-ink/35">Response time</p>
          <p className="mt-1 text-[12px] font-medium text-ink">Within one working day</p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-6">
            <div className="flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-gold" />
              <h3 className="font-display text-[23px] text-ink">Write to us</h3>
            </div>
            <p className="mt-1 text-[10.5px] text-ink/40">
              Your message goes straight to your designer, not a queue.
            </p>
            <div className="mt-5">
              <ContactForm defaultType="SUPPORT" user={{ name: user.name, email: user.email }} />
            </div>
          </div>

          <div className="mt-5 rounded-[4px] border border-ink/[0.07] bg-paper p-6">
            <h3 className="font-display text-[23px] text-ink">Frequently asked</h3>
            <div className="mt-4 divide-y divide-ink/[0.06] border-y border-ink/[0.06]">
              {faqs.map((f) => (
                <details key={f.q} className="group py-3.5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-medium text-ink">
                    {f.q}
                    <PlusCircle className="h-4 w-4 shrink-0 text-gold transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 max-w-xl text-[11.5px] leading-relaxed text-ink/50">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-gold" />
              <h3 className="font-display text-[20px] text-ink">Your recent notes</h3>
            </div>
            <div className="mt-4 space-y-3">
              {inquiries.length === 0 ? (
                <p className="rounded-[3px] border border-dashed border-ink/10 p-4 text-center text-[11px] text-ink/40">
                  No messages yet. We are a click away.
                </p>
              ) : (
                inquiries.map((i) => (
                  <Link key={i.id} href="/dashboard/support" className="block rounded-[3px] border border-ink/[0.06] p-3 transition hover:border-gold/40">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-[11px] font-medium text-ink">{i.subject}</p>
                      <Badge status={i.status} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-ink/45">{i.message}</p>
                    <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.14em] text-ink/30">{formatDate(i.createdAt)}</p>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[4px] bg-pine p-5 text-cream">
            <p className="text-[8.5px] uppercase tracking-[0.2em] text-gold">Travelling now?</p>
            <p className="mt-2 font-display text-[21px] leading-snug">
              Our on-trip line answers in under three minutes.
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-cream/45">
              Save this number before you fly. We are awake when you are.
            </p>
            <a href="tel:+14155550148" className="mt-3 inline-flex items-center gap-2 text-[11px] font-medium text-gold-soft">
              <Phone className="h-3.5 w-3.5" /> +1 (415) 555-0148
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
