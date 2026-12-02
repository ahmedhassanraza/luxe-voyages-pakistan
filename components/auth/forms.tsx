"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { loginSchema, registerSchema, forgotSchema } from "@/lib/validations";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] text-rose-600">{message}</p>;
}

function PasswordInput({
  register,
  name,
  placeholder = "Your password",
  id,
}: {
  register: UseFormRegister<any>;
  name: string;
  placeholder?: string;
  id: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        {...register(name)}
        placeholder={placeholder}
        className="input pr-11"
        autoComplete={name === "password" || name === "currentPassword" ? "current-password" : "new-password"}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/35 transition hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to sign in");
      toast({ title: `Welcome back, ${json.data.name.split(" ")[0]}` });
      const target = next || (json.data.role === "ADMIN" ? "/admin" : "/dashboard");
      router.push(target);
      router.refresh();
    } catch (err) {
      toast({ title: "Sign in failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  function useDemo(email: string, password: string) {
    setValue("email", email);
    setValue("password", password);
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="h-px w-8 bg-gold/60" /> Welcome back
      </p>
      <h1 className="mt-4 font-display text-[42px] leading-[1.05] text-ink">Sign in</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-ink/50">
        Your journeys, invoices and wishlist — all in one quiet place.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input id="email" type="email" {...register("email")} placeholder="you@example.com" className="input" autoComplete="email" />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="label mb-0">
              Password
            </label>
            <Link href="/forgot-password" className="text-[10px] text-ink/45 transition hover:text-forest">
              Forgot password?
            </Link>
          </div>
          <PasswordInput register={register} name="password" id="password" />
          <FieldError message={errors.password?.message} />
        </div>
        <button type="submit" disabled={loading} className="btn-gold w-full group">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Sign in
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </button>
      </form>

      <div className="mt-6 rounded-[3px] border border-line bg-paper p-4">
        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/40">
          Demo accounts
        </p>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => useDemo("demo@luxevoyages.com", "Demo@12345")}
            className="flex-1 rounded-[3px] border border-line px-3 py-2 text-left text-[10.5px] transition hover:border-gold"
          >
            <span className="block font-medium text-ink">Customer</span>
            <span className="text-ink/40">demo@luxevoyages.com</span>
          </button>
          <button
            type="button"
            onClick={() => useDemo("admin@luxevoyages.com", "Admin@12345")}
            className="flex-1 rounded-[3px] border border-line px-3 py-2 text-left text-[10.5px] transition hover:border-gold"
          >
            <span className="block font-medium text-ink">Admin</span>
            <span className="text-ink/40">admin@luxevoyages.com</span>
          </button>
        </div>
        <p className="mt-2 text-[9.5px] text-ink/30">Click to fill credentials, then sign in.</p>
      </div>

      <p className="mt-7 text-center text-[12px] text-ink/45">
        New to Luxe Voyages?{" "}
        <Link href="/register" className="font-medium text-forest underline decoration-gold/50 underline-offset-4 hover:text-gold">
          Create an account
        </Link>
      </p>
    </div>
  );
}

const registerFormSchema = registerSchema
  .extend({
    confirmPassword: z.string().min(1, "Confirm your password"),
    terms: z.boolean().refine((v) => v === true, { message: "Please accept the terms to continue" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerFormSchema>>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: z.infer<typeof registerFormSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to create your account");
      toast({ title: "Your account is ready", description: "Welcome to Luxe Voyages." });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast({ title: "Registration failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="h-px w-8 bg-gold/60" /> Begin here
      </p>
      <h1 className="mt-4 font-display text-[42px] leading-[1.05] text-ink">Create an account</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-ink/50">
        Save the places that call to you, and keep every detail of your journeys together.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" {...register("name")} placeholder="Amelia Hart" className="input" autoComplete="name" />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input id="email" type="email" {...register("email")} placeholder="you@example.com" className="input" autoComplete="email" />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <label htmlFor="phone" className="label">Phone (optional)</label>
          <input id="phone" {...register("phone")} placeholder="+44 20 7946 0123" className="input" autoComplete="tel" />
          <FieldError message={errors.phone?.message} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">Password</label>
            <PasswordInput register={register} name="password" id="password" placeholder="8+ characters" />
            <FieldError message={errors.password?.message} />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label">Confirm</label>
            <PasswordInput register={register} name="confirmPassword" id="confirmPassword" placeholder="Repeat password" />
            <FieldError message={errors.confirmPassword?.message} />
          </div>
        </div>
        <p className="text-[10px] text-ink/35">At least 8 characters, with a letter and a number.</p>
        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" {...register("terms")} className="mt-0.5 h-4 w-4 accent-[#C6A15B]" />
          <span className="text-[11px] leading-relaxed text-ink/50">
            I agree to the terms of service and privacy notice.
          </span>
        </label>
        <FieldError message={errors.terms?.message} />

        <button type="submit" disabled={loading} className="btn-gold w-full group">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Create account
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </button>
      </form>

      <p className="mt-6 text-center text-[12px] text-ink/45">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest underline decoration-gold/50 underline-offset-4 hover:text-gold">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: z.infer<typeof forgotSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to send the reset link");
      setSent(true);
      if (json.data?.devResetUrl) setDevUrl(json.data.devResetUrl);
    } catch (err) {
      toast({ title: "Request failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="h-px w-8 bg-gold/60" /> Password help
      </p>
      <h1 className="mt-4 font-display text-[42px] leading-[1.05] text-ink">Forgot your password?</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-ink/50">
        Enter the email on your account and we will send a link to choose a new one.
      </p>

      {sent ? (
        <div className="mt-7 rounded-[3px] border border-emerald-200 bg-emerald-50 p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="mt-2 text-[13px] font-medium text-emerald-800">Check your inbox.</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-emerald-700/80">
            If an account exists for that address, a reset link is on its way. It expires in one hour.
          </p>
          {devUrl ? (
            <div className="mt-4 rounded-[3px] border border-emerald-300/60 bg-white/70 p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                Development mode · no email provider configured
              </p>
              <Link href={devUrl} className="mt-1 block break-all text-[10.5px] text-emerald-800 underline">
                {devUrl}
              </Link>
            </div>
          ) : null}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="label">Email address</label>
            <input id="email" type="email" {...register("email")} placeholder="you@example.com" className="input" />
            <FieldError message={errors.email?.message} />
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full">
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Send reset link
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-[12px] text-ink/45">
        <Link href="/login" className="font-medium text-forest underline decoration-gold/50 underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

const resetFormSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters").regex(/[A-Za-z]/, "Include a letter").regex(/[0-9]/, "Include a number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function ResetPasswordForm({ token }: { token?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetFormSchema>>({
    resolver: zodResolver(resetFormSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <div>
        <h1 className="font-display text-[38px] leading-tight text-ink">Link not valid</h1>
        <p className="mt-3 text-[13px] text-ink/50">
          This reset link is missing or incomplete. Request a fresh one and try again.
        </p>
        <Link href="/forgot-password" className="btn-gold mt-6">
          Request a new link
        </Link>
      </div>
    );
  }

  async function onSubmit(values: z.infer<typeof resetFormSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: values.password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to reset your password");
      toast({ title: "Password updated", description: "You can now sign in." });
      router.push("/login");
    } catch (err) {
      toast({ title: "Reset failed", description: (err as Error).message, tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="h-px w-8 bg-gold/60" /> Almost there
      </p>
      <h1 className="mt-4 font-display text-[42px] leading-[1.05] text-ink">Choose a new password</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-ink/50">
        Something memorable, ideally. At least eight characters with a letter and a number.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
        <div>
          <label htmlFor="password" className="label">New password</label>
          <PasswordInput register={register} name="password" id="password" placeholder="New password" />
          <FieldError message={errors.password?.message} />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="label">Confirm password</label>
          <PasswordInput register={register} name="confirmPassword" id="confirmPassword" placeholder="Repeat password" />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
        <button type="submit" disabled={loading} className="btn-gold w-full">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Update password
        </button>
      </form>
    </div>
  );
}
