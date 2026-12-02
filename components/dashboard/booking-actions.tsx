"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard, X, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "@/components/ui/toast";

export function PayNowButton({
  paymentId,
  amount,
  compact = false,
}: {
  paymentId: string;
  amount: string;
  compact?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function pay() {
    setLoading(true);
    try {
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pay", method: "CARD" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Payment failed");
      toast({ title: "Payment successful", description: `${amount} received — thank you.` });
      router.refresh();
    } catch (err) {
      toast({ title: "Payment not completed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={pay}
      disabled={loading}
      className={
        compact
          ? "inline-flex items-center gap-1.5 rounded-[3px] border border-gold/50 bg-gold/10 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition hover:bg-gold/20 disabled:opacity-60"
          : "btn-gold w-full"
      }
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CreditCard className="h-3.5 w-3.5" />}
      Pay {amount}
    </button>
  );
}

export function CancelRequestButton({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request-cancellation", reason }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to submit request");
      toast({ title: "Request received", description: "Our team will respond within one working day." });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Request failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-[3px] border border-ink/10 py-3 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-ink/45 transition hover:border-rose-300 hover:text-rose-600"
      >
        Request cancellation
      </button>
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative w-full max-w-md rounded-[4px] bg-paper p-6 shadow-card"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 text-ink/35 hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <AlertTriangle className="h-5 w-5 text-clay" />
              <h3 className="mt-3 font-display text-[24px] text-ink">Request a cancellation</h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink/50">
                Our team will review your request against the booking terms and respond within one
                working day. Please tell us why, so we can help.
              </p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="A short note about your plans…"
                className="input mt-4 resize-none"
              />
              <div className="mt-4 flex gap-2">
                <button onClick={() => setOpen(false)} className="btn-outline flex-1">
                  Keep booking
                </button>
                <button onClick={submit} disabled={loading} className="btn-dark flex-1">
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Send request
                </button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
