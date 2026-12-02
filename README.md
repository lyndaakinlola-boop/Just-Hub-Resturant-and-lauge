# JUST EAT RESTAURANT & LOUNGE

Full-stack restaurant, online ordering, private dining, and lounge reservation platform built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Project Structure

- `src/pages/` — Home, About Us, Services & Menu, Events & Lounge Booking, Order Food, Order Confirmation, and Contact Us.
- `src/components/` — Navigation, Cart Drawer, Footer, Menu Cards, Private Dining section, and Table Reservation modal.
- `src/lib/api.ts` — Unified data layer supporting live Supabase Postgres + Auth + Storage and an offline/local-preview fallback when `.env` credentials are not yet configured.
- `supabase/migrations/` — SQL schema (`001_initial_schema.sql`) with Row-Level Security policies, server-side order calculation RPC, double-booking prevention trigger, Storage bucket, and seed data (`002_seed_data.sql`).

## Local Development

```bash
npm install
npm run dev
```

## Connecting Your Live Supabase Backend

1. Create a new Supabase project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_seed_data.sql` in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in your public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (never expose your `service_role` secret key in frontend code).
4. Create an admin user in Supabase Authentication, then promote their profile role in SQL:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-admin@domain.com';
   ```
5. Restart `npm run dev` — the application will automatically switch from local preview storage to live Supabase Auth, Postgres, and Storage.
