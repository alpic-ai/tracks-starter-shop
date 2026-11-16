# Shop (Rails)

Bean & Leaf, a small online shop: storefront, admin, cart, checkout and orders, in Ruby on Rails with Hotwire, ERB views and SQLite. The same app exists in other stacks beside this folder; `SPEC.md` is what it does.

- `app/models/`: Active Record models (`Product`, `Order`, `DiscountCode`, `Email`…), the session `Cart`, the `Checkout` form and the fake `PaymentGateway`
- `app/controllers/`: storefront controllers; `admin/` behind HTTP basic auth
- `app/views/`: ERB templates, `admin/` for the admin
- `app/mailers/`: order emails and `OutboxDelivery`, the delivery method that stores them in the outbox instead of sending them
- `app/assets/stylesheets/application.css`: the one stylesheet
- `config/routes.rb`: every page
- `db/migrate/`, `db/schema.rb`: the database
- `db/seeds.rb`: loads `seed.json`
- `test/`: Minitest tests, run against the seeded database

## Run

```sh
bundle install
bin/rails db:setup
bin/rails server
```

Then open http://localhost:3000. The admin is at /admin, user `admin`, password `admin` (or `ADMIN_PASSWORD`).

## Test

```sh
bin/rails test
```
