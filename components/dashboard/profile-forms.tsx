"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Check, KeyRound, UserRound } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { profileSchema, passwordSchema } from "@/lib/validations";

export function ProfileForm({
  user,
}: {
  user: { name: string; email: string; phone: string | null; country: string | null; bio: string | null };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
      country: user.country ?? "",
      bio: user.bio ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save your profile");
      toast({ title: "Profile updated", description: "Your details are saved." });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-[4px] border border-ink/[0.07] bg-paper p-6">
      <div className="flex items-center gap-2">
        <UserRound className="h-4 w-4 text-gold" />
        <h3 className="font-display text-[22px] text-ink">Personal details</h3>
      </div>
      <p className="mt-1 text-[10.5px] text-ink/40">
        Used on travel documents and to reach you while you are away.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="p-name">Full name</label>
          <input id="p-name" {...register("name")} className="input" />
          {errors.name ? <p className="mt-1 text-[11px] text-rose-600">{errors.name.message}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="p-email">Email</label>
          <input id="p-email" value={user.email} disabled className="input bg-sand/50 text-ink/40" />
          <p className="mt-1 text-[9.5px] text-ink/30">Contact us to change your email.</p>
        </div>
        <div>
          <label className="label" htmlFor="p-phone">Phone</label>
          <input id="p-phone" {...register("phone")} className="input" placeholder="+44 …" />
        </div>
        <div>
          <label className="label" htmlFor="p-country">Country of residence</label>
          <input id="p-country" {...register("country")} className="input" placeholder="United Kingdom" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="p-bio">Travel notes</label>
          <textarea
            id="p-bio"
            {...register("bio")}
            rows={3}
            className="input resize-none"
            placeholder="Dietary needs, seat preferences, the kind of places you love…"
          />
          {errors.bio ? <p className="mt-1 text-[11px] text-rose-600">{errors.bio.message}</p> : null}
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <button type="submit" disabled={loading || !isDirty} className="btn-gold">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Save changes
        </button>
      </div>
    </form>
  );
}

const changePasswordSchema = passwordSchema
  .extend({ confirmPassword: z.string().min(1, "Confirm your new password") })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function PasswordForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: z.infer<typeof changePasswordSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to change your password");
      toast({ title: "Password changed", description: "Use your new password next time you sign in." });
      reset();
    } catch (err) {
      toast({ title: "Change failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-[4px] border border-ink/[0.07] bg-paper p-6">
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-gold" />
        <h3 className="font-display text-[22px] text-ink">Password & security</h3>
      </div>
      <p className="mt-1 text-[10.5px] text-ink/40">Use at least eight characters with a letter and a number.</p>
      <div className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="currentPassword">Current password</label>
          <input id="currentPassword" type="password" {...register("currentPassword")} className="input" autoComplete="current-password" />
          {errors.currentPassword ? <p className="mt-1 text-[11px] text-rose-600">{errors.currentPassword.message}</p> : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="newPassword">New password</label>
            <input id="newPassword" type="password" {...register("newPassword")} className="input" autoComplete="new-password" />
            {errors.newPassword ? <p className="mt-1 text-[11px] text-rose-600">{errors.newPassword.message}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="confirmPassword">Confirm</label>
            <input id="confirmPassword" type="password" {...register("confirmPassword")} className="input" autoComplete="new-password" />
            {errors.confirmPassword ? <p className="mt-1 text-[11px] text-rose-600">{errors.confirmPassword.message}</p> : null}
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <button type="submit" disabled={loading} className="btn-dark">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Update password
        </button>
      </div>
    </form>
  );
}
