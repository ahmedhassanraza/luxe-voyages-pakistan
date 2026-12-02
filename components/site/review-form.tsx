"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export function ReviewForm({ packageId }: { packageId: string }) {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId, rating, title, comment }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to post your review");
      toast({ title: "Thank you for your note", description: "Your review is now live." });
      setTitle("");
      setComment("");
      router.refresh();
    } catch (err) {
      toast({ title: "Review not posted", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[4px] border border-line bg-paper p-6">
      <h3 className="font-display text-[24px] text-ink">Share your journey</h3>
      <p className="mt-1 text-[11.5px] text-ink/45">
        Reviews are published under your first name and verified against your booking.
      </p>
      <div className="mt-4 flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className="p-0.5"
          >
            <Star
              className={`h-5 w-5 transition ${
                (hover || rating) >= n ? "fill-gold text-gold" : "text-ink/20"
              }`}
            />
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="A title for your review (optional)"
          className="input"
          maxLength={100}
        />
        <textarea
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What stayed with you?"
          rows={4}
          className="input resize-none"
          maxLength={1200}
        />
      </div>
      <button type="submit" disabled={loading} className="btn-dark mt-4 w-full sm:w-auto">
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        Post review
      </button>
    </form>
  );
}
