import { Link, useLoaderData } from 'react-router'
import { api } from '../../api.ts'
import { formatPrice } from '../../format.ts'
import type { AdminProduct } from '../../types.ts'

export async function loader() {
  return api<AdminProduct[]>('/admin/products')
}

export default function ProductsPage() {
  const products = useLoaderData<typeof loader>()
  return (
    <>
      <div className="page-heading">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="button primary">
          New product
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th className="numeric">Price</th>
            <th className="numeric">Stock</th>
            <th>Visibility</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className={product.active ? undefined : 'inactive'}>
              <td>
                <Link to={`/admin/products/${product.id}`}>
                  {product.emoji} {product.name}
                </Link>
              </td>
              <td>{product.category.name}</td>
              <td className="numeric">{formatPrice(product.price)}</td>
              <td className="numeric">{product.stock}</td>
              <td>{product.active ? 'Active' : 'Inactive'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
