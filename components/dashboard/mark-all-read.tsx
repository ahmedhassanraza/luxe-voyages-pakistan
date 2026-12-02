"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export function MarkAllRead() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function mark() {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Unable to update notifications");
      toast({ title: "All caught up" });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={mark} disabled={loading} className="btn-outline btn-sm">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
      Mark all read
    </button>
  );
}
