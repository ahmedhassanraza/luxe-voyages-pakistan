"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, Loader2, Mail, Search, Trash2, Undo2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export type Subscriber = {
  id: string;
  email: string;
  name: string | null;
  status: string;
  createdAt: string;
};

export function NewsletterTable({ subscribers }: { subscribers: Subscriber[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return subscribers.filter((s) => {
      const q = query.toLowerCase().trim();
      const matchQuery =
        !q ||
        s.email.toLowerCase().includes(q) ||
        (s.name ?? "").toLowerCase().includes(q);
      const matchFilter = filter === "all" || s.status === filter;
      return matchQuery && matchFilter;
    });
  }, [subscribers, query, filter]);

  async function setStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/newsletter/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update subscriber");
      toast({ title: status === "ACTIVE" ? "Subscriber restored" : "Subscriber unsubscribed" });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this subscriber permanently?")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/newsletter/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to delete subscriber");
      toast({ title: "Subscriber deleted" });
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: (err as Error).message, tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  function exportCsv() {
    const rows = [
      ["Email", "Name", "Status", "Joined"],
      ...filtered.map((s) => [s.email, s.name ?? "", s.status, formatDate(s.createdAt)]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `luxe-voyages-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export ready", description: `${filtered.length} subscribers downloaded.` });
  }

  const active = subscribers.filter((s) => s.status === "ACTIVE").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-[3px] border border-ink/[0.07] bg-paper p-1">
            {["all", "ACTIVE", "UNSUBSCRIBED"].map((f) => (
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
          <span className="text-[10px] text-ink/40">
            {active} active of {subscribers.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subscribers…"
              className="input h-10 pl-9 text-[11.5px]"
            />
          </div>
          <button onClick={exportCsv} className="btn-outline btn-sm shrink-0">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-ink/[0.07] bg-paper">
        <div className="overflow-x-auto">
          <table className="table-luxe">
            <thead>
              <tr>
                <th>Subscriber</th>
                <th>Joined</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
                        <Mail className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[11.5px] font-medium text-ink">{s.email}</p>
                        {s.name ? <p className="text-[9.5px] text-ink/35">{s.name}</p> : null}
                      </div>
                    </div>
                  </td>
                  <td className="text-[10.5px] text-ink/55">{formatDate(s.createdAt)}</td>
                  <td>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ring-1 ring-inset ${
                        s.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-stone-100 text-stone-500 ring-stone-200"
                      }`}
                    >
                      {s.status.toLowerCase()}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setStatus(s.id, s.status === "ACTIVE" ? "UNSUBSCRIBED" : "ACTIVE")}
                        disabled={busy === s.id}
                        className="flex h-7 items-center gap-1 rounded-[2px] px-2 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-ink/45 transition hover:bg-sand hover:text-ink disabled:opacity-40"
                      >
                        {busy === s.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : s.status === "ACTIVE" ? (
                          <Undo2 className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {s.status === "ACTIVE" ? "Unsubscribe" : "Restore"}
                      </button>
                      <button
                        onClick={() => remove(s.id)}
                        disabled={busy === s.id}
                        className="flex h-7 w-7 items-center justify-center rounded-[2px] text-ink/35 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        aria-label="Delete subscriber"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[11.5px] text-ink/40">
                    No subscribers match this view.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
