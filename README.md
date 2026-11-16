# Shop

Bean & Leaf, a small online shop selling coffee, tea and brewing gear: a storefront with catalog, cart and checkout, and an admin for products, orders, discount codes and the email outbox. The same app in five stacks, one per folder, so agents can be compared on it stack by stack.

- `nextjs`: Next.js, React and TypeScript
- `django`: Django and Python
- `rails`: Ruby on Rails and Hotwire
- `laravel`: Laravel, Livewire and PHP
- `fastapi-react`: FastAPI and Python behind a Vite + React app

Each folder stands on its own, with SQLite and its own README. [`shared/SPEC.md`](shared/SPEC.md) is what they all build and [`shared/seed.json`](shared/seed.json) the data they all start from. `scripts/sync.sh` copies both into every folder; CI fails when a copy drifts.
