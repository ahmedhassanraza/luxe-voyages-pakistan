"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Download, Loader2, RotateCcw, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

export type AdminPayment = {
  id: string;
  invoiceNo: string;
  transactionRef: string;
  amount: number;
  refundAmount: number | null;
  method: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  customer: string;
  email: string;
  reference: string;
  journey: string;
};

export function PaymentsTable({ payments }: { payments: AdminPayment[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [refunding, setRefunding] = useState<AdminPayment | null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const q = query.toLowerCase().trim();
      const matchQuery =
        !q ||
        p.invoiceNo.toLowerCase().includes(q) ||
        p.customer.toLowerCase().includes(q) ||
        p.journey.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q);
      const matchFilter = filter === "all" || p.status === filter;
      return matchQuery && matchFilter;
    });
  }, [payments, query, filter]);

  const totals = useMemo(() => {
    const paid = payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
    const pending = payments.filter((p) => p.status === "PENDING").reduce((s, p) => s + p.amount, 0);
    const refunded = payments.reduce((s, p) => s + (p.refundAmount ?? 0), 0);
    return { paid, pending, refunded };
  }, [payments]);

  function openRefund(p: AdminPayment) {
    setRefunding(p);
    setAmount(String(p.amount));
  }

  async function submitRefund() {
    if (!refunding) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/payments/${refunding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refund", amount: Number(amount) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Refund failed");
      toast({ title: "Refund issued", description: `${formatCurrency(Number(amount))} returned to the guest.` });
      setRefunding(null);
      router.refresh();
    } catch (err) {
      toast({ title: "Refund failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/40">Collected</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{formatCurrency(totals.paid)}</p>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/40">Outstanding</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{formatCurrency(totals.pending)}</p>
        </div>
        <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-4">
          <p className="text-[8.5px] uppercase tracking-[0.18em] text-ink/40">Refunded</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{formatCurrency(totals.refunded)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-[3px] border border-ink/[0.07] bg-paper p-1">
          {["all", "PAID", "PENDING", "REFUNDED"].map((f) => (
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
            placeholder="Search invoice, guest, journey…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Guest</th>
                <th>Journey</th>
                <th>Method</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <p className="font-medium text-ink">{p.invoiceNo}</p>
                    <p className="text-[9px] text-ink/30">{p.reference}</p>
                  </td>
                  <td>
                    <p className="text-[11px] text-ink/70">{p.customer}</p>
                    <p className="text-[9.5px] text-ink/35">{p.email}</p>
                  </td>
                  <td className="max-w-[200px] truncate text-[10.5px] text-ink/55">{p.journey}</td>
                  <td className="text-[9.5px] uppercase tracking-[0.08em] text-ink/45">
                    {p.method.replace("_", " ")}
                  </td>
                  <td className="text-[10.5px] text-ink/55">
                    {formatDate(p.paidAt ?? p.createdAt)}
                  </td>
                  <td className="text-[11.5px] font-medium text-ink">
                    {formatCurrency(p.amount)}
                    {p.refundAmount ? (
                      <p className="text-[9px] font-normal text-rose-600">
                        −{formatCurrency(p.refundAmount)}
                      </p>
                    ) : null}
                  </td>
                  <td><Badge status={p.status} /></td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/dashboard/payments/${p.id}/invoice`}
                        className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/40 transition hover:bg-sand hover:text-ink"
                        aria-label="View invoice"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Link>
                      {p.status === "PAID" ? (
                        <button
                          onClick={() => openRefund(p)}
                          className="flex h-7 items-center gap-1 rounded-[2px] px-2 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-ink/40 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <RotateCcw className="h-3 w-3" /> Refund
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[11.5px] text-ink/40">
                    No payments match this view.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {refunding ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
              onClick={() => setRefunding(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative w-full max-w-sm rounded-[4px] bg-paper p-6 shadow-card"
            >
              <button
                onClick={() => setRefunding(null)}
                className="absolute right-4 top-4 text-ink/35 hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <RotateCcw className="h-5 w-5 text-clay" />
              <h3 className="mt-3 font-display text-[23px] text-ink">Issue a refund</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink/50">
                {refunding.invoiceNo} · {refunding.customer}. Maximum refundable is{" "}
                {formatCurrency(refunding.amount)}.
              </p>
              <div className="mt-4">
                <label className="label">Refund amount</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={refunding.amount}
                  min={1}
                  className="input"
                />
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setRefunding(null)} className="btn-outline flex-1">
                  Cancel
                </button>
                <button onClick={submitRefund} disabled={busy} className="btn-dark flex-1">
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Issue refund
                </button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
