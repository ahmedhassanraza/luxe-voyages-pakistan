"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock, ShieldCheck, CreditCard, Landmark, Wallet, Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

const schema = z.object({
  travelDate: z.string().min(1, "Choose a departure date"),
  travelers: z.coerce.number().int().min(1).max(20),
  rooms: z.coerce.number().int().min(1).max(10),
  specialRequests: z.string().max(800).optional(),
  paymentMethod: z.enum(["CARD", "BANK_TRANSFER", "PAYPAL"]),
  travelerNames: z
    .array(z.object({ fullName: z.string().min(2, "Enter a full name") }))
    .min(1),
});

type FormValues = z.infer<typeof schema>;

const methods = [
  { value: "CARD", label: "Card", note: "Visa · Mastercard · Amex", icon: CreditCard },
  { value: "BANK_TRANSFER", label: "Bank transfer", note: "Details sent by email", icon: Landmark },
  { value: "PAYPAL", label: "PayPal", note: "Secure checkout", icon: Wallet },
] as const;

export function BookingForm({
  pkg,
  user,
  initialDate,
}: {
  pkg: {
    id: string;
    slug: string;
    title: string;
    price: number;
    currency: string;
    durationDays: number;
    maxTravelers: number;
    image: string;
    dates: string[];
  };
  user: { name: string; email: string };
  initialDate?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const defaultDate = initialDate && pkg.dates.includes(initialDate) ? initialDate : pkg.dates[0] ?? "";

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      travelDate: defaultDate,
      travelers: 2,
      rooms: 1,
      paymentMethod: "CARD",
      specialRequests: "",
      travelerNames: [{ fullName: user.name }, { fullName: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "travelerNames" });
  const travelers = watch("travelers");
  const method = watch("paymentMethod");

  useEffect(() => {
    const count = Number(travelers) || 1;
    if (count > fields.length) {
      for (let i = fields.length; i < count; i++) append({ fullName: i === 0 ? user.name : "" });
    } else if (count < fields.length) {
      for (let i = fields.length; i > count; i--) remove(i - 1);
    }
  }, [travelers, fields.length, append, remove, user.name]);

  const total = useMemo(() => pkg.price * (Number(travelers) || 1), [pkg.price, travelers]);

  async function onSubmit(values: FormValues) {
    if (!agreed) {
      toast({ title: "Please accept the booking terms", tone: "error" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          packageId: pkg.id,
          travelerNames: values.travelerNames.map((t) => t.fullName),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to create your booking");
      toast({
        title: "Journey reserved",
        description: "Your designer will confirm within one working day.",
      });
      router.push(`/dashboard/bookings/${json.data.id}?created=1`);
      router.refresh();
    } catch (err) {
      toast({ title: "Booking failed", description: (err as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-[4px] border border-line bg-paper p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[26px] text-ink">Your journey</h2>
          <span className="rounded-full bg-sand px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest">
            Step 1 of 2
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="travelDate">
              Departure date
            </label>
            <select id="travelDate" {...register("travelDate")} className="input cursor-pointer">
              {pkg.dates.length === 0 ? <option value="">Dates on request</option> : null}
              {pkg.dates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
                </option>
              ))}
            </select>
            {errors.travelDate ? (
              <p className="mt-1 text-[11px] text-rose-600">{errors.travelDate.message}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="travelers">
              Travellers
            </label>
            <select id="travelers" {...register("travelers")} className="input cursor-pointer">
              {Array.from({ length: pkg.maxTravelers }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? "traveller" : "travellers"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="rooms">
              Rooms
            </label>
            <select id="rooms" {...register("rooms")} className="input cursor-pointer">
              {Array.from({ length: Math.min(5, pkg.maxTravelers) }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? "room" : "rooms"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-[4px] border border-line bg-paper p-6 sm:p-7">
        <h2 className="font-display text-[26px] text-ink">Who is travelling</h2>
        <p className="mt-1 text-[11.5px] text-ink/45">
          Names should match passports. You can refine these later with your designer.
        </p>
        <div className="mt-4 space-y-3">
          {fields.map((field, i) => (
            <div key={field.id}>
              <label className="label" htmlFor={`traveler-${i}`}>
                Traveller {i + 1} {i === 0 ? "· lead guest" : ""}
              </label>
              <input
                id={`traveler-${i}`}
                {...register(`travelerNames.${i}.fullName` as const)}
                placeholder="Full name as on passport"
                className="input"
              />
              {errors.travelerNames?.[i]?.fullName ? (
                <p className="mt-1 text-[11px] text-rose-600">
                  {errors.travelerNames[i]?.fullName?.message}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[4px] border border-line bg-paper p-6 sm:p-7">
        <h2 className="font-display text-[26px] text-ink">Payment</h2>
        <p className="mt-1 text-[11.5px] text-ink/45">
          A 20% deposit secures your place. The balance is due 60 days before departure.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {methods.map((m) => (
            <label
              key={m.value}
              className={`cursor-pointer rounded-[3px] border p-4 transition ${
                method === m.value
                  ? "border-gold bg-gold/[0.06] ring-1 ring-gold/30"
                  : "border-line hover:border-ink/25"
              }`}
            >
              <input type="radio" value={m.value} {...register("paymentMethod")} className="sr-only" />
              <m.icon className="h-4 w-4 text-gold" />
              <p className="mt-2 text-[12px] font-medium text-ink">{m.label}</p>
              <p className="text-[10px] text-ink/40">{m.note}</p>
            </label>
          ))}
        </div>
        <div className="mt-4 rounded-[3px] border border-amber-200 bg-amber-50 px-4 py-3 text-[10.5px] leading-relaxed text-amber-800">
          <strong className="font-semibold">Development mode:</strong> payments are simulated. No
          card is charged. Connect Stripe keys in <code>.env</code> to enable live payments.
        </div>
        <div className="mt-5">
          <label className="label" htmlFor="specialRequests">
            Anything we should know? (optional)
          </label>
          <textarea
            id="specialRequests"
            {...register("specialRequests")}
            rows={3}
            placeholder="Dietary needs, celebrations, room preferences…"
            className="input resize-none"
          />
        </div>
      </div>

      <div className="rounded-[4px] border border-line bg-paper p-6 sm:p-7">
        <h2 className="font-display text-[26px] text-ink">Before you book</h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#C6A15B]"
          />
          <span className="text-[11.5px] leading-relaxed text-ink/55">
            I have read and accept the booking terms, the cancellation policy and the privacy
            notice. I understand a deposit is required to confirm the journey.
          </span>
        </label>
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.18em] text-ink/40">Total for {travelers} travellers</p>
            <p className="font-display text-[30px] leading-none text-ink">{formatCurrency(total, pkg.currency)}</p>
          </div>
          <button type="submit" disabled={submitting} className="btn-gold group">
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
            Confirm reservation
          </button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[10px] text-ink/35">
          <ShieldCheck className="h-3 w-3 text-emerald-600" />
          Secure, encrypted request · No payment taken today
        </p>
      </div>
    </form>
  );
}
