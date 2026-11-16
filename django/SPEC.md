# Bean & Leaf shop

A small online shop selling coffee, tea and brewing gear: a storefront for customers and an admin for the people running it. Every folder of this repository is the same app in another stack: same pages, same rules, same seed. This file is the spec they all follow.

## Data

Money is in integer cents, euros, shown as `€12.50`. Dates in UTC.

- **Category**: slug, name.
- **Product**: slug, name, description, emoji (shown as its picture), price, stock, category, active. An inactive product is hidden from the storefront.
- **Discount code**: code (stored uppercase, matched case-insensitively), either a percent off or an amount off, a minimum subtotal, active.
- **Order**: number (`BL-1001`, `BL-1002`… in creation order), email, name, shipping address (line, city, postal code, country), its lines (product, name and unit price at the time, quantity), discount code applied if any, subtotal, discount, shipping, total, status, created at.
- **Email**: to, subject, body, created at. The outbox: emails are stored, never sent.

## Rules

- **Shipping** is €4.90, free when the subtotal after discount is €50 or more.
- **Discount**: a percent off rounds down to the cent; an amount off never makes the subtotal negative. A code that is unknown, inactive or under its minimum subtotal is refused with a message saying which.
- **Cart** lives in the visitor's session. Adding a product already in it adds to its quantity. A quantity is never more than the product's stock: adding more caps it and says so.
- **Checkout** asks for email, name, address and card (number, expiry `MM/YY`, CVC), with the discount code of the cart. The card goes to a fake payment gateway, one module of its own, so a real one can replace it:
  - `4242 4242 4242 4242`: paid.
  - `4000 0000 0000 0002`: declined, "Your card was declined."
  - Anything else that fails the Luhn check, or an expiry in the past: refused, "Check your card details."
  - Any other valid number: paid.
- **Paying** happens in one transaction: stock is checked again and taken, the order is created with status `paid`, the cart is emptied and an "Order BL-1001 confirmed" email goes to the outbox with the lines and total. A declined or refused card creates no order and keeps the cart.
- **Order status** goes `paid` → `shipped` → `delivered`. A `paid` order can be `cancelled`, which puts its stock back. Marking an order shipped adds an "Order BL-1001 shipped" email to the outbox.

## Storefront

- `/`: the catalog, active products as cards (emoji, name, price, "Out of stock" at 0), filtered by category (`?category=coffee`) and searched by name (`?q=`).
- `/products/<slug>`: the product, its description, stock left and "Add to cart" with a quantity.
- `/cart`: lines with quantity to change or remove, a discount code field, subtotal, discount, shipping and total, "Checkout".
- `/checkout`: the form above, the order summary, "Pay €xx.xx". Errors are shown next to their field.
- `/orders/<number>`: the confirmation, its lines, totals and status.
- A header on every page: the shop's name linking to `/`, the categories and the cart with its item count.

## Admin

Under `/admin`, behind HTTP basic auth: user `admin`, password from the `ADMIN_PASSWORD` environment variable, `admin` when unset.

- `/admin`: today's orders and revenue, the last 30 days' revenue, the 5 latest orders and products with 5 or fewer left.
- `/admin/products`: list, create, edit; no delete, a product is made inactive instead.
- `/admin/orders`: list with status filter; an order's page with its lines, customer and the next status buttons.
- `/admin/discounts`: list, create, edit, activate or deactivate.
- `/admin/outbox`: the emails, newest first, each one opened in full.

## Seed

`seed.json` beside this file holds the categories, products, discount codes and a few orders with their emails. Every stack loads it from that file as is, with one command its README gives, into a fresh SQLite database. Its orders keep their numbers, and the next one continues after the highest.

## Tests

Each stack tests these with its framework's usual test runner, against a database seeded from `seed.json`:

1. A cart of 2 Ethiopia Yirgacheffe and 1 Ceramic Pour-Over Dripper with `WELCOME10` totals: subtotal €54.00, discount €5.40, shipping €4.90, total €53.50.
2. Paying with `4242 4242 4242 4242` creates order `BL-1004` as `paid`, takes the stock, empties the cart and adds its email to the outbox.
3. Paying with `4000 0000 0000 0002` creates no order and keeps the stock and the cart.
4. Adding more than the stock caps the quantity at the stock.
5. `SAVE5` on a €30 subtotal is refused for its minimum; `SPRING` is refused as inactive.
6. Cancelling a `paid` order puts its stock back; a `shipped` order cannot be cancelled.
7. `/admin` answers 401 without the password.

## Stack conventions

- Start from the framework's own generator with its defaults and keep the agent files (`AGENTS.md`, `CLAUDE.md`) it writes, adding none.
- Use what that stack's team would usually reach for: its ORM and migrations, its templates or components, its form handling and validation. No extra services: SQLite, no queue, no cache server, no Docker.
- Server-rendered stacks render HTML; Vite + React talks to FastAPI through a JSON API under `/api`.
- Plain, tidy styling with what the generator ships (Tailwind where it comes with it, otherwise one stylesheet). No UI kit.
- The folder's `README.md` says what is where and gives the commands to install, migrate and seed, run, and test.
