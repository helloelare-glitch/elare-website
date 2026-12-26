# ElAre — Admin, QR Registration & Membership setup

This guide takes the completed codebase live. The code is implemented; the
steps below connect it to **your** Supabase project. Nothing here needs a
password or token to be shared with anyone — you run these in your own
Supabase dashboard.

## What was built

- **Admin dashboard** at `/admin` — product add/edit/deactivate/delete,
  multiple image upload (Supabase Storage) or image URLs, stock/sizes/
  colours/material/manufacturing date/availability, QR unit generation,
  downloadable QR PNGs, printable QR sheets, registered customers per
  product, statistics with charts + date filters (real DB records only),
  early-access management.
- **QR product registration** — each physical unit has a unique code such as
  `LR1-001`. Its QR opens `/register/LR1-001` (mobile-first). The customer
  logs in with their existing ElAre account, confirms Customer ID + full
  name, and the product is registered exactly once (database row lock +
  unique constraints prevent duplicates/races). Success screen, full product
  details, and **My Registered Products** at `/registered-products`.
- **Membership** — automatic from eligible registrations only:
  0–4 Regular, 5–10 Elite, 11+ Premier. Badges, progress, history at
  `/membership`. Elite/Premier get the deep-purple + gold + black VIP theme
  on account, cart, membership, early access, and (via a stored tier hint
  from the previous session) the login page. Customers cannot change their
  own tier — there is no API for it and a database trigger blocks direct
  profile edits.
- **Early access** at `/early-access` — admin sets product, start/end,
  eligible tiers, VIP discount %, Premier priority hours, enable/disable.
  Eligibility and discounts are validated on the server at checkout
  (`/api/early-access/validate`), not just hidden in the UI.

## 1. Environment variables

Copy `.env.example` to `.env.local` (locally) and set the same variables in
your hosting provider (e.g. Vercel → Settings → Environment Variables):

| Variable | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon/public key |
| `NEXT_PUBLIC_SITE_URL` | Your live domain, e.g. `https://elare.example` (used inside printed QR codes — set this **before** printing tags) |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional, server-only. Supabase → Settings → API → service_role key. Never expose it in browser code. |

Without env vars the site still renders using the static catalogue in
`data/products.ts`; database features show a clear “not configured” state.

## 2. Run the database migration

In Supabase → **SQL Editor**, paste and run:

```
supabase/migrations/202612260001_elare_admin_qr_membership.sql
```

It is idempotent (safe to re-run) and does not drop existing data. It
creates/extends: `profiles` (customer ID, role, membership), `products`,
`product_units` (QR codes), `product_registrations`, `purchase_records`,
`membership_history`, `early_access_products`, `offers`, `orders`, plus
`addresses`/`wishlist`/`product_registry`/`product_serials` if missing —
with relationships, unique/check constraints, indexes, Row Level Security,
the atomic `register_product` RPC, membership recompute, and the
`product-images` storage bucket with policies.

> Assumption recorded from the audit: the repo had no schema, and the
> catalogue was static, so `products.id` is a bigint (matching existing
> cart/wishlist numeric ids). If your Supabase project already has a
> `products` table with a different id type, tell your developer before
> running the migration.

## 3. Make the first admin

1. Sign up on the website with the owner's email (or use an existing account).
2. In Supabase SQL Editor run, replacing the email:

```sql
update public.profiles set role = 'admin'
where email = 'owner@example.com';
```

3. Log in and open `/admin`. Only accounts with `role = 'admin'` can use
   admin APIs — this is checked on the server for every request, and RLS
   enforces it in the database too.

## 4. Storage bucket

The migration creates the public `product-images` bucket and admin-only
write policies. If bucket creation was blocked in your project, create it
manually: Supabase → Storage → New bucket → name `product-images`, Public.
Admins can always paste image URLs in the product form as a fallback.

## 5. QR printing flow

1. Admin → Products → add a product with a unique code (e.g. `LR1`) and set
   “Auto-generate QR codes” units + size/colour — or later use the
   **QR Codes** tab to generate more units for any product/variant.
2. Each unit gets the next unique code (`LR1-001`, `LR1-002`, …). Codes are
   never reused.
3. Download a single QR PNG, or **Print QR sheet** for a printable grid.
   Print and attach one label per physical piece.
4. A customer scans the tag → `/register/LR1-001` → logs in → confirms
   Customer ID (shown on their Membership page) + full name → registered.
   A second scan shows “Already registered”.
5. Optional purchase-date verification: insert a row into
   `purchase_records` (unit_id, purchase_date) when a piece is sold and
   that verified date is used automatically; otherwise the customer may
   enter the purchase date and it is labelled “as entered by you”.

## 6. Catalogue behaviour

Once the migration is run, env vars are set, and at least one **active**
product exists in the database, `/shop` and product pages use database
products (so admin edits appear on the site). Before that, the bundled
static catalogue is shown. Deactivated products disappear from the shop.

## 7. Local development & checks

```bash
npm ci
cp .env.example .env.local   # fill in your values
npm run dev                  # http://localhost:3000
npm test                     # membership / QR code / early-access logic
npm run lint
npm run build
```

## 8. Deployment notes

- Set all env vars in the host **before** building (NEXT_PUBLIC_* are baked
  in at build time), including `NEXT_PUBLIC_SITE_URL` with the final domain.
- In Supabase → Authentication → URL Configuration, add your domain and
  `https://your-domain/auth/complete` as a redirect URL (Google login and
  email confirmation), and enable the Email and Google providers under
  Authentication → Providers.
- Re-print QR tags if the domain changes — codes themselves stay the same,
  only the URL inside the QR changes.
