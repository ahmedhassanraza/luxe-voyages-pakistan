"use client";

import { useState } from "react";
import { ArrowRight, Loader2, Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to subscribe");
      setDone(true);
      setEmail("");
      toast({ title: "You're on the list", description: "Look out for our next edition of Voyage." });
    } catch (err) {
      toast({ title: "Subscription failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={
          dark
            ? "flex items-center gap-2 border-b border-white/25 pb-2 focus-within:border-gold"
            : "flex items-center gap-2 border-b border-ink/20 pb-2 focus-within:border-gold"
        }
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={
            dark
              ? "w-full bg-transparent py-2 text-[13px] text-cream placeholder:text-cream/40 focus:outline-none"
              : "w-full bg-transparent py-2 text-[13px] text-ink placeholder:text-ink/40 focus:outline-none"
          }
        />
        <button
          type="submit"
          disabled={loading || done}
          className={
            dark
              ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-ink transition hover:bg-gold-soft disabled:opacity-60"
              : "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-cream transition hover:bg-forest disabled:opacity-60"
          }
          aria-label="Subscribe"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : done ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      <p className={`mt-2.5 text-[10px] ${dark ? "text-cream/35" : "text-ink/35"}`}>
        {done ? "Thank you — your first letter arrives soon." : "One considered letter each month. No noise."}
      </p>
    </form>
  );
}
