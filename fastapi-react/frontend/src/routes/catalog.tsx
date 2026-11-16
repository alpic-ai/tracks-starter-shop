import { Form, Link, useLoaderData, useRouteLoaderData, useSearchParams, type LoaderFunctionArgs } from 'react-router'
import { api } from '../api.ts'
import { formatPrice } from '../format.ts'
import type { Product } from '../types.ts'
import type { loader as rootLoader } from './root.tsx'

export async function loader({ request }: LoaderFunctionArgs) {
  return api<Product[]>(`/products${new URL(request.url).search}`)
}

export default function Catalog() {
  const products = useLoaderData<typeof loader>()
  const root = useRouteLoaderData<typeof rootLoader>('root')
  const [searchParams] = useSearchParams()
  const category = root?.categories.find((category) => category.slug === searchParams.get('category'))

  return (
    <>
      <div className="page-heading">
        <h1>{category?.name ?? 'All products'}</h1>
        <Form className="search" role="search">
          {category && <input type="hidden" name="category" value={category.slug} />}
          <input type="search" name="q" placeholder="Search by name" defaultValue={searchParams.get('q') ?? ''} />
          <button type="submit">Search</button>
        </Form>
      </div>
      {products.length === 0 ? (
        <p className="muted">No products match.</p>
      ) : (
        <ul className="product-grid">
          {products.map((product) => (
            <li key={product.slug}>
              <Link to={`/products/${product.slug}`} className="product-card">
                <span className="product-emoji">{product.emoji}</span>
                <span className="product-name">{product.name}</span>
                <span className="product-price">{formatPrice(product.price)}</span>
                {product.stock === 0 && <span className="out-of-stock">Out of stock</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
