import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router'
import { api } from '../api.ts'
import { formatPrice } from '../format.ts'
import type { Cart, Product } from '../types.ts'

export async function loader({ params }: LoaderFunctionArgs) {
  return api<Product>(`/products/${params.slug}`)
}

export async function action({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const cart = await api<Cart>('/cart/items', {
    method: 'POST',
    body: { product: params.slug, quantity: Number(form.get('quantity')) },
  })
  return { notices: cart.notices }
}

export default function ProductPage() {
  const product = useLoaderData<typeof loader>()
  const added = useActionData<typeof action>()
  const navigation = useNavigation()

  return (
    <article className="product-detail">
      <div className="product-picture">{product.emoji}</div>
      <div>
        <p className="muted">
          <Link to={`/?category=${product.category.slug}`}>{product.category.name}</Link>
        </p>
        <h1>{product.name}</h1>
        <p className="product-detail-price">{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        {product.stock === 0 ? (
          <p className="out-of-stock">Out of stock</p>
        ) : (
          <>
            <p className="muted">{product.stock} left</p>
            <Form method="post" className="add-to-cart">
              <label>
                Quantity
                <input type="number" name="quantity" min={1} max={product.stock} defaultValue={1} required />
              </label>
              <button type="submit" className="primary" disabled={navigation.state === 'submitting'}>
                Add to cart
              </button>
            </Form>
          </>
        )}
        {added &&
          (added.notices.length > 0 ? (
            added.notices.map((notice) => (
              <p key={notice} className="notice">
                {notice}
              </p>
            ))
          ) : (
            <p className="success">
              Added to your cart. <Link to="/cart">View cart</Link>
            </p>
          ))}
      </div>
    </article>
  )
}
