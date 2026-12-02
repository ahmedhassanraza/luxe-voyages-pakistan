"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X, Compass } from "lucide-react";
import { cn, initials } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Tour Packages" },
  { href: "/experiences", label: "Experiences" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export type NavUser = { name: string; role: string } | null;

export function Navbar({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const isHome = pathname === "/";
  const solid = !isHome || scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[80] transition-all duration-500",
          solid
            ? "border-b border-line/80 bg-cream/95 py-3 shadow-[0_10px_40px_-30px_rgba(10,22,24,0.6)] backdrop-blur-xl"
            : "border-b border-white/10 bg-gradient-to-b from-ink/50 to-transparent py-5"
        )}
      >
        <div className="container-x flex items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-2.5" aria-label="Luxe Voyages home">
            <Compass
              className={cn(
                "h-5 w-5 transition-transform duration-700 group-hover:rotate-90",
                solid ? "text-gold" : "text-gold-soft"
              )}
              strokeWidth={1.2}
            />
            <span className="leading-none">
              <span
                className={cn(
                  "block font-display text-[25px] tracking-[0.01em] transition-colors sm:text-[27px]",
                  solid ? "text-ink" : "text-white"
                )}
              >
                Luxe Voyages
              </span>
              <span
                className={cn(
                  "mt-1 hidden text-[7px] font-medium uppercase tracking-[0.42em] sm:block",
                  solid ? "text-ink/40" : "text-white/55"
                )}
              >
                Private travel atelier
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "gold-underline nav-link",
                    active && "nav-link-active",
                    solid && "text-ink/65 hover:text-ink",
                    solid && active && "text-ink"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            {user ? (
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                className={cn(
                  "flex items-center gap-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors",
                  solid ? "text-ink/70 hover:text-ink" : "text-white/80 hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] tracking-normal",
                    solid ? "border-gold/50 bg-gold/10 text-forest" : "border-white/30 bg-white/10 text-white"
                  )}
                >
                  {initials(user.name)}
                </span>
                <span className="hidden xl:inline">{user.role === "ADMIN" ? "Admin" : "My trips"}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors",
                  solid ? "text-ink/70 hover:text-ink" : "text-white/80 hover:text-white"
                )}
              >
                Sign in
              </Link>
            )}
            <Link href="/packages" className="btn-gold btn-sm group">
              Book now
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button
            onClick={() => setOpen(true)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border transition lg:hidden",
              solid ? "border-ink/15 text-ink" : "border-white/30 text-white"
            )}
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[90] flex flex-col bg-ink text-cream lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container-x flex items-center justify-between py-5">
              <span className="font-display text-2xl">Luxe Voyages</span>
              <button
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-cream"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="container-x flex flex-1 flex-col justify-between pb-8 pt-4">
              <nav className="flex flex-col">
                {links.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05, duration: 0.5 }}
                    className="border-b border-white/10"
                  >
                    <Link
                      href={link.href}
                      className="flex items-baseline justify-between py-4"
                      onClick={() => setOpen(false)}
                    >
                      <span className="font-display text-[30px] font-light">{link.label}</span>
                      <span className="text-[9px] tracking-[0.3em] text-gold">0{i + 1}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-8 space-y-3">
                {user ? (
                  <Link
                    href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                    className="btn-gold w-full"
                    onClick={() => setOpen(false)}
                  >
                    {user.role === "ADMIN" ? "Admin dashboard" : "My dashboard"}
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/login" className="btn-ghost-light w-full" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                    <Link href="/register" className="btn-gold w-full" onClick={() => setOpen(false)}>
                      Create account
                    </Link>
                  </div>
                )}
                <p className="pt-3 text-center text-[10px] uppercase tracking-[0.24em] text-cream/35">
                  +1 (415) 555-0148 · concierge@luxevoyages.com
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
