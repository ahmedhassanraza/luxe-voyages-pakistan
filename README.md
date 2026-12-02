# Luxe Voyages — Bespoke Luxury Travel Agency

A premium, full-stack travel agency platform for **Luxe Voyages**, built with Next.js 15 (App Router) + React 19 + TypeScript, styled with Tailwind CSS, animated with Motion, charted with Recharts, validated with Zod and React Hook Form.

## Features

**Public website**

- Cinematic homepage (dark hero, parallax image, serif display type, gold accents) with hero
  search, featured destinations, featured journeys, why us, offers, journal, testimonials, stats,
  newsletter and footer.
- Destination listing + detail (search, region/style filters, gallery lightbox, highlights).
- Journey / package listing + detail (search, destination & category filters, sorting, itinerary
  accordion, reviews, gallery, wishlist).
- Experiences, About, Contact pages.

**Customer experience**

- Register / login / logout / forgot & reset password / change password (httpOnly JWT session cookie).
- Customer dashboard: overview (next journey, stats, designer card, notifications, recommendations),
  bookings (All / Upcoming / Pending / Completed / Cancelled tabs, detail page, cancel request),
  wishlist, payments & invoices (simulated pay-now + printable invoice), notifications, profile &
  security, concierge / support.
- Booking flow (`/book/[slug]`): reservation form → simulated payment → confirmation; invoices and
  refunds in place.

**Admin experience**

- Admin dashboard: KPI stats, revenue area chart + bookings chart, most-booked journeys, inquiries.
- Management: bookings (status transitions), destinations, tour packages, customers (suspend),
  payments (refunds), website content (testimonials / offers / site copy), inquiries, newsletter,
  reports with date range + CSV export.

**Backend**

- REST API routes under `/api/*` with Zod validation and server-side role guards
  (`requireUser`, `requireAdmin`, `apiUser`, `apiAdmin`).
- PostgreSQL + Prisma data model, hosted on **Netlify Database** (managed Postgres).

---

## Getting started

### Prerequisites

- Node.js 18.18+ / 20+ and npm.

### Install & run

```bash
npm install
cp .env.example .env
npm run db:setup     # prisma generate + prisma db push + prisma/seed.mjs
npm run dev          # http://localhost:3000
```

### Database

Production runs on **Netlify Database** (managed Postgres). Netlify injects the connection
string as `NETLIFY_DB_URL`, which `lib/prisma.ts` uses automatically. The schema and demo seed
data live as SQL migrations in `netlify/database/migrations/` and are applied by Netlify on
every deploy — never run them by hand against the hosted database.

When you change `prisma/schema.prisma`, add a new migration file (do not edit applied ones), e.g.:

```bash
npx prisma migrate diff --from-schema-datasource prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma --script \
  > netlify/database/migrations/<timestamp>_<describe_change>.sql
```

For local development against your own Postgres, set `DATABASE_URL` and run:

```bash
npm run db:push      # prisma db push
npm run db:seed      # seed demo data
npm run db:studio    # prisma studio
```

### Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `NETLIFY_DB_URL` | Netlify Database connection (set automatically on Netlify) | — |
| `DATABASE_URL` | Local Postgres connection (used when `NETLIFY_DB_URL` is absent) | — |
| `AUTH_SECRET` | JWT signing secret | dev fallback |
| `NEXT_PUBLIC_SITE_URL` | Public base URL (reset links, metadata) | `http://localhost:3000` |
| `RESEND_API_KEY` | Resend email key (optional) | — |
| `EMAIL_FROM` | From address for emails | `concierge@luxevoyages.com` |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe (optional) | — |

### Commands

```bash
npm run dev        # next dev
npm run build      # production build (prisma generate + next build)
npm start         # serve production build (port 3000)
npm run db:setup  # generate + push + seed
npm run lint       # next lint
```

---

## Demo credentials

- Admin: `admin@luxevoyages.com` / `Admin@12345`
- Customer: `demo@luxevoyages.com` / `Demo@12345`

## Auth & roles

- Sessions use an httpOnly JWT cookie (`lv_session`, jose, 7-day expiry).
- Middleware protects `/dashboard/*` and `/admin/*`; server components and API routes re-check
  roles server-side.

## Booking & payments

- Guests create a booking from `/packages/[slug]` or `/book/[slug]` (`PENDING` / `UNPAID`, 20%
  deposit model).
- Payments are simulated in development (no real charge); admin can mark paid / issue refunds.
- Guests may request cancellation (`CANCELLATION_REQUESTED`); admin confirms / cancels.

## Admin

- `/admin` overview, bookings, destinations, packages, customers, payments, content, inquiries,
  newsletter, reports.

## Production notes

- Connect Resend / Stripe keys before relying on real email or payment flows.
- Admin image upload writes to `public/uploads`.
- For object storage (S3 etc.) swap the upload handler — schema storage paths stay DB values.

## Project status & known issues

See `PROJECT_STATUS.md`.
