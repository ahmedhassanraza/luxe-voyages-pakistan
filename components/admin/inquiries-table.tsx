"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  type: string;
  status: string;
  createdAt: string;
};

const statuses = ["NEW", "IN_PROGRESS", "RESOLVED"];

export function InquiriesTable({ inquiries }: { inquiries: AdminInquiry[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return inquiries.filter((i) => {
      const q = query.toLowerCase().trim();
      const matchQuery =
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.subject.toLowerCase().includes(q);
      const matchFilter = filter === "all" || i.status === filter;
      return matchQuery && matchFilter;
    });
  }, [inquiries, filter, query]);

  async function setStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update inquiry");
      toast({ title: "Inquiry updated", description: `Marked as ${status.toLowerCase().replace("_", " ")}.` });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  const counts = {
    all: inquiries.length,
    NEW: inquiries.filter((i) => i.status === "NEW").length,
    IN_PROGRESS: inquiries.filter((i) => i.status === "IN_PROGRESS").length,
    RESOLVED: inquiries.filter((i) => i.status === "RESOLVED").length,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-[3px] border border-ink/[0.07] bg-paper p-1 no-scrollbar">
          {["all", ...statuses].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex shrink-0 items-center gap-1.5 rounded-[2px] px-3 py-2 text-[9.5px] font-medium uppercase tracking-[0.1em] transition ${
                filter === f ? "bg-ink text-cream" : "text-ink/50 hover:bg-sand hover:text-ink"
              }`}
            >
              {f.replace("_", " ").toLowerCase()}
              <span className={`text-[8.5px] ${filter === f ? "text-gold" : "text-ink/30"}`}>
                {counts[f as keyof typeof counts] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inquiries…"
            className="input h-10 pl-9 text-[11.5px]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="divide-y divide-ink/[0.06]">
          {filtered.map((i) => {
            const open = expanded === i.id;
            return (
              <div key={i.id}>
                <button
                  onClick={() => setExpanded(open ? null : i.id)}
                  className="flex w-full items-start gap-3 px-5 py-4 text-left transition hover:bg-sand/30"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      i.status === "NEW" ? "bg-gold/15 text-forest" : "bg-sand text-ink/40"
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[12px] font-medium text-ink">{i.subject}</p>
                      <span className="rounded-full bg-ink/[0.05] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink/45">
                        {i.type.toLowerCase()}
                      </span>
                      <Badge status={i.status} />
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-ink/40">
                      {i.name} · {i.email} · {formatDate(i.createdAt)}
                    </p>
                    {!open ? (
                      <p className="mt-1 line-clamp-1 text-[10.5px] text-ink/45">{i.message}</p>
                    ) : null}
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-ink/30 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open ? (
                  <div className="border-t border-ink/[0.05] bg-cream/50 px-5 py-4 sm:pl-16">
                    <p className="max-w-3xl whitespace-pre-line text-[11.5px] leading-relaxed text-ink/60">
                      {i.message}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${i.email}?subject=Re: ${encodeURIComponent(i.subject)}`}
                        className="flex items-center gap-1.5 rounded-[3px] border border-ink/10 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/55 transition hover:border-gold hover:text-ink"
                      >
                        <Mail className="h-3 w-3" /> Reply by email
                      </a>
                      {i.phone ? (
                        <a
                          href={`tel:${i.phone}`}
                          className="flex items-center gap-1.5 rounded-[3px] border border-ink/10 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/55 transition hover:border-gold hover:text-ink"
                        >
                          <Phone className="h-3 w-3" /> {i.phone}
                        </a>
                      ) : null}
                      <div className="ml-auto flex items-center gap-1">
                        {statuses.map((s) => (
                          <button
                            key={s}
                            disabled={busy === i.id || i.status === s}
                            onClick={() => setStatus(i.id, s)}
                            className={`rounded-[3px] border px-2.5 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] transition disabled:opacity-40 ${
                              i.status === s
                                ? "border-gold bg-gold/15 text-forest"
                                : "border-ink/10 text-ink/50 hover:border-gold hover:text-ink"
                            }`}
                          >
                            {busy === i.id ? (
                              <Loader2 className="mr-1 inline h-2.5 w-2.5 animate-spin" />
                            ) : null}
                            {s.replace("_", " ").toLowerCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
          {filtered.length === 0 ? (
            <p className="px-5 py-12 text-center text-[11.5px] text-ink/40">
              No inquiries match this view.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
