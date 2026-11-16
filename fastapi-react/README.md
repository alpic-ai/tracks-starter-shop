# Shop (FastAPI + React)

Bean & Leaf, a small online shop: storefront, admin, cart, checkout and orders, in FastAPI with SQLAlchemy behind a Vite + React app. The same app exists in other stacks beside this folder; `SPEC.md` is what it does.

- `backend/app/main.py`: the FastAPI app, its session cookie and its routers
- `backend/app/routers/`: the JSON API under `/api`: catalog, cart, checkout and orders, admin
- `backend/app/models.py`: SQLAlchemy models; `backend/alembic/` holds their migrations
- `backend/app/cart.py`, `pricing.py`, `orders.py`: the cart in the session, discounts and shipping, paying and order status
- `backend/app/payments.py`: the fake payment gateway
- `backend/app/emails.py`: the emails written to the outbox
- `backend/app/seed.py`: loads `seed.json` into the database
- `backend/tests/`: the API tests
- `frontend/src/router.tsx`: the pages, each in `frontend/src/routes/` with its loader and action
- `frontend/src/index.css`: the stylesheet

## Run

```sh
cd backend
uv sync
uv run alembic upgrade head && uv run python -m app.seed
uv run fastapi dev
```

and in a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The admin is at /admin, user `admin`, password `admin` (or `ADMIN_PASSWORD`): the browser asks for them. Outside development, set `SECRET_KEY`, which signs the session cookie.

## Test

```sh
cd backend
uv run pytest
```
