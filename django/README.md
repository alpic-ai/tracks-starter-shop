# Shop (Django)

Bean & Leaf, a small online shop: storefront, admin, cart, checkout and orders, in Django with its templates, forms and ORM on SQLite. The same app exists in other stacks beside this folder; `SPEC.md` is what it does.

- `shop/`: the project settings and root URLs
- `catalog/`: categories and products, the catalog and product pages, the `euros` template filter
- `cart/`: the session cart and its totals (`cart.py`), the cart page
- `discounts/`: discount codes and the rules that accept or refuse them
- `orders/`: orders and their status flow, checkout (`checkout.py`), confirmation page, emails and the `seed` command
- `payments/gateway.py`: the fake payment gateway
- `outbox/`: the stored emails
- `dashboard/`: the admin under `/admin`, its basic auth middleware and forms
- `templates/`, `static/shop.css`: the shared layout and the one stylesheet

## Run

```sh
uv sync
uv run python manage.py migrate && uv run python manage.py seed
uv run python manage.py runserver
```

Then open http://localhost:8000. The admin is at /admin, user `admin`, password `admin` (or `ADMIN_PASSWORD`).

## Test

```sh
uv run python manage.py test
```
