# Shop (Next.js)

Bean & Leaf, a small online shop: storefront, admin, cart, checkout and orders, in Next.js with the App Router, Server Actions, Prisma and SQLite. The same app exists in other stacks beside this folder; `SPEC.md` is what it does.

- `app/(shop)/`: the storefront pages, with the cart and checkout Server Actions beside them
- `app/admin/`: the admin pages and their Server Actions
- `proxy.ts`: HTTP basic auth in front of `/admin`
- `lib/cart.ts`: the cart, kept in a cookie, and its totals
- `lib/orders.ts`: paying for a cart and moving an order through its statuses
- `lib/payment-gateway.ts`: the fake payment gateway
- `lib/emails.ts`: the emails written to the outbox
- `prisma/`: the schema, its migrations and the seed script, which loads `seed.json` through `lib/seed.ts`
- `tests/`: the Vitest suite, run against a database seeded from `seed.json`

## Run

```sh
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Then open http://localhost:3000. The admin is at /admin, user `admin`, password `admin` (or `ADMIN_PASSWORD`).

## Test

```sh
npm test
```
