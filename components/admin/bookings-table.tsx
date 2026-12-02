"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  Download,
  Loader2,
  MapPin,
  Search,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export type AdminBooking = {
  id: string;
  reference: string;
  status: string;
  paymentStatus: string;
  travelDate: string;
  returnDate: string | null;
  createdAt: string;
  travelers: number;
  rooms: number;
  totalAmount: number;
  specialRequests: string | null;
  cancellationReason: string | null;
  customer: { name: string; email: string; phone: string | null };
  package: { title: string; slug: string; durationDays: number; destination: string; country: string };
  payment: { id: string; invoiceNo: string; status: string; method: string; amount: number } | null;
  travelersList: { id: string; fullName: string }[];
};

const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "CANCELLATION_REQUESTED"];
const tabs = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "CANCELLATION_REQUESTED", label: "Cancellation requests" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export function AdminBookingsTable({ bookings }: { bookings: AdminBooking[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminBooking | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchTab = tab === "all" || b.status === tab;
      const q = query.toLowerCase().trim();
      const matchQuery =
        !q ||
        b.reference.toLowerCase().includes(q) ||
        b.customer.name.toLowerCase().includes(q) ||
        b.customer.email.toLowerCase().includes(q) ||
        b.package.title.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [bookings, tab, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: bookings.length };
    for (const s of statuses) map[s] = bookings.filter((b) => b.status === s).length;
    return map;
  }, [bookings]);

  async function updateStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update booking");
      toast({ title: "Booking updated", description: `Status set to ${status.toLowerCase().replace("_", " ")}.` });
      setSelected(null);
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-[3px] border border-ink/[0.07] bg-paper p-1 no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-[2px] px-3 py-2 text-[9.5px] font-medium uppercase tracking-[0.1em] transition ${
                tab === t.key ? "bg-ink text-cream" : "text-ink/50 hover:bg-sand hover:text-ink"
              }`}
            >
              {t.label}
              <span className={`text-[8.5px] ${tab === t.key ? "text-gold" : "text-ink/30"}`}>
                {counts[t.key] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, guest, journey…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Journey</th>
                <th>Travel date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} className="cursor-pointer" onClick={() => setSelected(b)}>
                  <td>
                    <p className="font-medium text-ink">{b.reference}</p>
                    <p className="text-[9px] uppercase tracking-[0.1em] text-ink/35">
                      {formatDate(b.createdAt)}
                    </p>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand font-display text-[9px] text-forest">
                        {initials(b.customer.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-medium text-ink">{b.customer.name}</p>
                        <p className="truncate text-[9.5px] text-ink/35">{b.customer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="max-w-[220px] truncate text-[11.5px] text-ink/70">{b.package.title}</p>
                    <p className="text-[9.5px] text-ink/35">
                      {b.travelers} guests · {b.package.destination}
                    </p>
                  </td>
                  <td className="text-[11px] text-ink/55">{formatDate(b.travelDate)}</td>
                  <td className="text-[11.5px] font-medium text-ink">{formatCurrency(b.totalAmount)}</td>
                  <td><Badge status={b.paymentStatus} /></td>
                  <td><Badge status={b.status} /></td>
                  <td>
                    <ChevronRight className="h-3.5 w-3.5 text-ink/25" />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[11.5px] text-ink/40">
                    No bookings match this view.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selected ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[4px] bg-paper shadow-card"
            >
              <div className="flex items-start justify-between border-b border-line px-6 py-4">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-gold">Booking {selected.reference}</p>
                  <h3 className="mt-1 font-display text-[24px] leading-tight text-ink">{selected.package.title}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-ink/45">
                    <MapPin className="h-3 w-3" /> {selected.package.destination}, {selected.package.country}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-full p-2 text-ink/40 hover:bg-sand hover:text-ink"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-px bg-ink/[0.06] sm:grid-cols-3">
                {[
                  { icon: CalendarDays, label: "Travel", value: `${formatDate(selected.travelDate)}` },
                  { icon: Users, label: "Party", value: `${selected.travelers} guests · ${selected.rooms} rooms` },
                  { icon: Wallet, label: "Total", value: formatCurrency(selected.totalAmount) },
                ].map((item) => (
                  <div key={item.label} className="bg-paper p-4">
                    <item.icon className="h-3.5 w-3.5 text-gold" />
                    <p className="mt-1.5 text-[8px] uppercase tracking-[0.16em] text-ink/35">{item.label}</p>
                    <p className="text-[11.5px] font-medium text-ink">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status={selected.status} />
                  <Badge status={selected.paymentStatus} />
                  <span className="text-[9.5px] uppercase tracking-[0.14em] text-ink/35">
                    Booked {formatDate(selected.createdAt)}
                  </span>
                </div>

                <div className="rounded-[3px] border border-ink/[0.07] p-4">
                  <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/35">Guest</p>
                  <p className="mt-1 text-[12px] font-medium text-ink">{selected.customer.name}</p>
                  <p className="text-[11px] text-ink/45">
                    {selected.customer.email}
                    {selected.customer.phone ? ` · ${selected.customer.phone}` : ""}
                  </p>
                </div>

                <div>
                  <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/35">Travellers</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.travelersList.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full border border-ink/10 bg-cream px-2.5 py-1 text-[10px] text-ink/60"
                      >
                        {t.fullName}
                      </span>
                    ))}
                  </div>
                </div>

                {selected.specialRequests ? (
                  <div className="rounded-[3px] bg-sand/60 p-3">
                    <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/40">Guest notes</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink/60">{selected.specialRequests}</p>
                  </div>
                ) : null}

                {selected.cancellationReason ? (
                  <div className="rounded-[3px] border border-rose-200 bg-rose-50 p-3">
                    <p className="text-[8.5px] uppercase tracking-[0.18em] text-rose-600">Cancellation note</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-rose-700/80">{selected.cancellationReason}</p>
                  </div>
                ) : null}

                <div className="border-t border-line pt-4">
                  <p className="mb-2 text-[8.5px] uppercase tracking-[0.18em] text-ink/35">Update status</p>
                  <div className="flex flex-wrap gap-2">
                    {statuses.map((s) => (
                      <button
                        key={s}
                        disabled={busy === selected.id || selected.status === s}
                        onClick={() => updateStatus(selected.id, s)}
                        className={`rounded-[3px] border px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition disabled:opacity-40 ${
                          selected.status === s
                            ? "border-gold bg-gold/15 text-forest"
                            : "border-ink/10 text-ink/55 hover:border-gold hover:text-ink"
                        }`}
                      >
                        {busy === selected.id ? <Loader2 className="mr-1 inline h-3 w-3 animate-spin" /> : null}
                        {s.replace("_", " ").toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={`/packages/${selected.package.slug}`} className="btn-outline btn-sm">
                    View journey
                  </Link>
                  {selected.payment ? (
                    <Link
                      href={`/dashboard/payments/${selected.payment.id}/invoice`}
                      className="btn-dark btn-sm"
                    >
                      <Download className="h-3.5 w-3.5" /> {selected.payment.invoiceNo}
                    </Link>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
