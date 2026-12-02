"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { contactSchema } from "@/lib/validations";

type Values = z.infer<typeof contactSchema>;

export function ContactForm({
  defaultType = "GENERAL",
  user,
}: {
  defaultType?: "GENERAL" | "SUPPORT" | "CANCELLATION";
  user?: { name: string; email: string } | null;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      subject: "",
      message: "",
      type: defaultType,
    },
  });

  async function onSubmit(values: Values) {
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to send your message");
      setSent(true);
      reset({ ...values, subject: "", message: "" });
      toast({ title: "Message received", description: "A designer will reply within one working day." });
    } catch (err) {
      toast({ title: "Message not sent", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[4px] border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <h3 className="mt-3 font-display text-[27px] text-emerald-900">Thank you — it&apos;s in good hands.</h3>
        <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-emerald-800/70">
          A travel designer will reply within one working day. For anything urgent, call
          +1 (415) 555-0148 and we will pick up.
        </p>
        <button onClick={() => setSent(false)} className="btn-outline mt-5">
          Send another note
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("type")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label">Your name</label>
          <input id="c-name" {...register("name")} className="input" placeholder="Full name" />
          {errors.name ? <p className="mt-1 text-[11px] text-rose-600">{errors.name.message}</p> : null}
        </div>
        <div>
          <label htmlFor="c-email" className="label">Email</label>
          <input id="c-email" type="email" {...register("email")} className="input" placeholder="you@example.com" />
          {errors.email ? <p className="mt-1 text-[11px] text-rose-600">{errors.email.message}</p> : null}
        </div>
        <div>
          <label htmlFor="c-phone" className="label">Phone (optional)</label>
          <input id="c-phone" {...register("phone")} className="input" placeholder="+1 …" />
        </div>
        <div>
          <label htmlFor="c-subject" className="label">Subject</label>
          <input id="c-subject" {...register("subject")} className="input" placeholder="What is this about?" />
          {errors.subject ? <p className="mt-1 text-[11px] text-rose-600">{errors.subject.message}</p> : null}
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="label">Your message</label>
        <textarea
          id="c-message"
          {...register("message")}
          rows={5}
          className="input resize-none"
          placeholder="Tell us a little about the journey you have in mind — dates, company, the feeling you are after."
        />
        {errors.message ? <p className="mt-1 text-[11px] text-rose-600">{errors.message.message}</p> : null}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] leading-relaxed text-ink/35">
          We reply within one working day. Your details stay private.
        </p>
        <button type="submit" disabled={loading} className="btn-gold group shrink-0">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Send message
        </button>
      </div>
    </form>
  );
}
