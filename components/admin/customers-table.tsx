"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  active: boolean;
  createdAt: string;
  bookingsCount: number;
  totalSpent: number;
  lastTrip: string | null;
};

export function CustomersTable({
  customers,
  currentAdminId,
}: {
  customers: AdminCustomer[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "suspended">("all");
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const q = query.toLowerCase().trim();
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.country ?? "").toLowerCase().includes(q);
      const matchFilter =
        filter === "all" || (filter === "active" ? c.active : !c.active);
      return matchQuery && matchFilter;
    });
  }, [customers, query, filter]);

  async function toggleActive(c: AdminCustomer) {
    setBusy(c.id);
    try {
      const res = await fetch(`/api/admin/customers/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !c.active }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update customer");
      toast({
        title: c.active ? "Account suspended" : "Account restored",
        description: `${c.name} can ${c.active ? "no longer" : "now"} sign in.`,
      });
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-[3px] border border-ink/[0.07] bg-paper p-1">
          {(["all", "active", "suspended"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-[2px] px-3 py-2 text-[9.5px] font-medium uppercase tracking-[0.1em] transition ${
                filter === f ? "bg-ink text-cream" : "text-ink/50 hover:bg-sand hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, country…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Country</th>
                <th>Joined</th>
                <th>Bookings</th>
                <th>Spent</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="cursor-pointer" onClick={() => setSelected(c)}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest font-display text-[10px] text-cream">
                        {initials(c.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-medium text-ink">
                          {c.name}
                          {c.id === currentAdminId ? (
                            <span className="ml-1.5 text-[8px] uppercase tracking-[0.1em] text-gold">you</span>
                          ) : null}
                        </p>
                        <p className="truncate text-[9.5px] text-ink/35">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[10.5px] text-ink/55">{c.country ?? "—"}</td>
                  <td className="text-[10.5px] text-ink/55">{formatDate(c.createdAt)}</td>
                  <td className="text-[10.5px] text-ink/55">{c.bookingsCount}</td>
                  <td className="text-[11px] font-medium text-ink">{formatCurrency(c.totalSpent)}</td>
                  <td>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ring-1 ring-inset ${
                        c.active
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-rose-50 text-rose-700 ring-rose-200"
                      }`}
                    >
                      {c.active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td>
                    <ChevronRight className="h-3.5 w-3.5 text-ink/25" />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[11.5px] text-ink/40">
                    No customers match this view.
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
              className="relative w-full max-w-md rounded-[4px] bg-paper p-6 shadow-card"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-ink/35 hover:bg-sand hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest font-display text-[20px] text-cream">
                {initials(selected.name)}
              </span>
              <h3 className="mt-3 font-display text-[24px] text-ink">{selected.name}</h3>
              <div className="mt-1 space-y-1 text-[11px] text-ink/50">
                <p className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3 text-gold" /> {selected.email}
                </p>
                {selected.phone ? (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-gold" /> {selected.phone}
                  </p>
                ) : null}
                {selected.country ? (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-gold" /> {selected.country}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-ink/[0.07]">
                <div className="bg-paper p-3">
                  <p className="font-display text-[22px] leading-none text-ink">{selected.bookingsCount}</p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.14em] text-ink/35">Bookings</p>
                </div>
                <div className="bg-paper p-3">
                  <p className="font-display text-[22px] leading-none text-ink">
                    {formatCurrency(selected.totalSpent)}
                  </p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.14em] text-ink/35">Lifetime value</p>
                </div>
              </div>

              <div className="mt-4 rounded-[3px] border border-ink/[0.07] p-3 text-[10.5px] text-ink/50">
                <p className="flex items-center justify-between">
                  <span>Member since</span>
                  <span className="font-medium text-ink">{formatDate(selected.createdAt)}</span>
                </p>
                <p className="mt-1 flex items-center justify-between">
                  <span>Most recent journey</span>
                  <span className="font-medium text-ink">{selected.lastTrip ?? "None yet"}</span>
                </p>
              </div>

              {selected.id === currentAdminId ? (
                <p className="mt-4 rounded-[3px] bg-sand/60 px-3 py-2.5 text-[10px] text-ink/50">
                  <ShieldCheck className="mr-1 inline h-3 w-3 text-emerald-600" />
                  This is your own account and cannot be suspended.
                </p>
              ) : (
                <button
                  onClick={() => toggleActive(selected)}
                  disabled={busy === selected.id}
                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-[3px] py-3 text-[9.5px] font-semibold uppercase tracking-[0.16em] transition disabled:opacity-60 ${
                    selected.active
                      ? "border border-rose-200 text-rose-600 hover:bg-rose-50"
                      : "bg-forest text-cream hover:bg-ink"
                  }`}
                >
                  {busy === selected.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : selected.active ? (
                    <Ban className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {selected.active ? "Suspend account" : "Restore account"}
                </button>
              )}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
