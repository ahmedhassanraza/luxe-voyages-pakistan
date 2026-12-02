# Luxe Voyages — Project Status

A premium luxury travel agency website: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + Prisma + Netlify Database (Postgres). Design system: Cormorant Garamond + Jost (Google Fonts), palette of ink / pine / forest / sand / cream / gold / clay.

## Completed

- **Public site**: homepage (cinematic hero + parallax image, hero search, featured destinations, packages, experiences, why us, offers, journal, testimonials, stats, newsletter, footer); `/destinations` listing + detail (filters/gallery); `/packages` listing + detail (search/filter/sort, itinerary, reviews, wishlist); `/experiences`, `/about`, `/contact`; `/book/[slug]` guarded booking checkout with simulated payment.
- **Auth**: register / login / logout / forgot & reset password / change password (httpOnly JWT session cookie, jose, 7-day).
- **Customer dashboard** (`/dashboard`): overview, bookings (tabs + detail + cancel request), wishlist, payments & invoices (pay-now + invoice), notifications, profile & security, concierge.
- **Admin dashboard** (`/admin`): overview (stats, Recharts charts, most booked), bookings, destinations, packages, customers, payments, content, inquiries, newsletter, reports (date range + CSV export).
- **APIs**: auth, bookings, payments, wishlist, reviews, notifications, contact, newsletter, profile, admin CRUDs + upload + reports/export.
- **DB**: Prisma + Netlify Database (schema + seed applied from `netlify/database/migrations/`); admin `admin@luxevoyages.com / Admin@12345`, customer `demo@luxevoyages.com / Demo@12345`.
- **Build**: `npm run build` passes.

## Fixes applied in this session

- `/packages?sort=…&minPrice=…` returned 500 (Prisma rejected numeric-string filters). Now coerced with `Number(...)` in `lib/queries.listPackages`.

## Remaining tasks

- None blocking: full public + auth + customer + admin smoke tested, build green, README + PROJECT_STATUS written.

## Run

```bash
npm run db:setup   # prisma generate + db push + seed
npm run dev        # development
npm start         # production (port 3000)
```
