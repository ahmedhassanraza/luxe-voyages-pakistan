"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function WishlistButton({
  packageId,
  destinationId,
  initialSaved = false,
  variant = "light",
  label = true,
}: {
  packageId?: string;
  destinationId?: string;
  initialSaved?: boolean;
  variant?: "light" | "dark" | "icon";
  label?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId, destinationId }),
      });
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update wishlist");
      setSaved(!saved);
      toast({
        title: saved ? "Removed from your wishlist" : "Saved to your wishlist",
        description: saved ? undefined : "Find it anytime under My wishlist.",
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Something went wrong", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  if (variant === "icon") {
    return (
      <button
        onClick={toggle}
        disabled={loading}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition",
          saved
            ? "border-rose-300/60 bg-rose-50 text-rose-500"
            : "border-white/40 bg-ink/20 text-white hover:border-white hover:bg-ink/35"
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[3px] border px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition disabled:opacity-60",
        variant === "dark"
          ? "border-white/25 text-cream hover:border-gold hover:text-gold"
          : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
      )}
    >
      <Heart className={cn("h-3.5 w-3.5", saved && "fill-rose-500 text-rose-500")} />
      {label ? (saved ? "Saved to wishlist" : "Save to wishlist") : null}
    </button>
  );
}
