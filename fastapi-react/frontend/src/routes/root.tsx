import { Link, Outlet, useLoaderData } from 'react-router'
import { api } from '../api.ts'
import type { Cart, Category } from '../types.ts'

export async function loader() {
  const [categories, cart] = await Promise.all([api<Category[]>('/categories'), api<Cart>('/cart')])
  return { categories, cart }
}

export default function Root() {
  const { categories, cart } = useLoaderData<typeof loader>()
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            Bean &amp; Leaf
          </Link>
          <nav className="header-nav">
            {categories.map((category) => (
              <Link key={category.slug} to={`/?category=${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </nav>
          <Link to="/cart" className="cart-link">
            Cart <span className="cart-count">{cart.item_count}</span>
          </Link>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
