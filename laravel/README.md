# Shop (Laravel)

Bean & Leaf, a small online shop: storefront, admin, cart, checkout and orders, in Laravel 13 with Livewire 4, Blade, Tailwind and SQLite. The same app exists in other stacks beside this folder; `SPEC.md` is what it does.

- `app/Models`: Eloquent models (categories, products, discount codes, orders and their lines, outbox emails)
- `app/Services/Cart.php`: the session cart, with `Totals.php` for discount and shipping
- `app/Actions/PlaceOrder.php`: paying, in one transaction
- `app/Payments`: the fake payment gateway behind `PaymentGateway`, bound in `app/Providers/AppServiceProvider.php`
- `app/Services/Outbox.php`: the emails, stored and never sent
- `app/Http/Controllers`: catalog, order confirmation and the admin (`Admin/`), behind `Http/Middleware/AdminBasicAuth.php`
- `resources/views/pages`: the cart and checkout Livewire pages; `components/` holds the header and add-to-cart components
- `routes/web.php`: every route
- `database/migrations`, `database/seeders/DatabaseSeeder.php`: the schema, and the seed loaded from `seed.json`
- `tests/Feature`: the tests

## Run

```sh
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
composer run dev
```

Then open http://localhost:8000. The admin is at /admin, user `admin`, password `admin` (or `ADMIN_PASSWORD`).

## Test

```sh
composer test
```
