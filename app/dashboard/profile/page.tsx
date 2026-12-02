import Link from "next/link";
import { ShieldCheck, Sparkles, BadgeCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserDashboardData } from "@/lib/queries";
import { ProfileForm, PasswordForm } from "@/components/dashboard/profile-forms";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const { stats } = await getUserDashboardData(user.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold">Your account</p>
        <h2 className="mt-2 font-display text-[32px] leading-tight text-ink sm:text-[38px]">Profile & security</h2>
        <p className="mt-1.5 text-[12px] text-ink/45">
          Keep your details current — it makes the unexpected much easier to handle.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-6 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-forest font-display text-[26px] text-cream">
              {initials(user.name)}
            </span>
            <h3 className="mt-3 font-display text-[24px] text-ink">{user.name}</h3>
            <p className="text-[10.5px] text-ink/40">{user.email}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-forest">
              <BadgeCheck className="h-3 w-3" /> Voyager member
            </span>
            <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-ink/[0.07]">
              <div className="bg-paper p-3">
                <p className="font-display text-[22px] leading-none text-ink">{stats.completed}</p>
                <p className="mt-1 text-[8px] uppercase tracking-[0.14em] text-ink/35">Journeys</p>
              </div>
              <div className="bg-paper p-3">
                <p className="font-display text-[22px] leading-none text-ink">{stats.wishlist}</p>
                <p className="mt-1 text-[8px] uppercase tracking-[0.14em] text-ink/35">Saved</p>
              </div>
            </div>
            <p className="mt-4 text-[10px] text-ink/35">
              Member since {formatDate(user.createdAt, { month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="rounded-[4px] border border-ink/[0.07] bg-paper p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">Your travel profile</p>
            </div>
            <div className="mt-3 space-y-2 text-[10.5px]">
              <p className="flex items-center justify-between text-ink/45">
                <span>Lifetime travel</span>
                <span className="font-medium text-ink">{formatCurrency(stats.totalSpent)}</span>
              </p>
              <p className="flex items-center justify-between text-ink/45">
                <span>Phone</span>
                <span className="font-medium text-ink">{user.phone ?? "Not added"}</span>
              </p>
              <p className="flex items-center justify-between text-ink/45">
                <span>Country</span>
                <span className="font-medium text-ink">{user.country ?? "Not added"}</span>
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-[3px] bg-sand/60 p-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-[9.5px] leading-relaxed text-ink/50">
                Your details are encrypted and never shared without consent.
              </p>
            </div>
          </div>

          <div className="rounded-[4px] bg-pine p-5 text-cream">
            <p className="font-display text-[19px] leading-snug">Need a copy of your data?</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-cream/45">
              Write to our concierge and we will send everything we hold on file.
            </p>
            <Link href="/dashboard/support" className="mt-3 inline-flex text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
              Request data export
            </Link>
          </div>
        </div>

        <div className="space-y-5 xl:col-span-2">
          <ProfileForm
            user={{
              name: user.name,
              email: user.email,
              phone: user.phone,
              country: user.country,
              bio: user.bio,
            }}
          />
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}
