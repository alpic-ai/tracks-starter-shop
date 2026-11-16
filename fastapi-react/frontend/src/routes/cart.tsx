import { Form, Link, useActionData, useLoaderData, type ActionFunctionArgs } from 'react-router'
import { api, formErrors } from '../api.ts'
import TotalsTable from '../components/TotalsTable.tsx'
import { formatPrice } from '../format.ts'
import type { Cart } from '../types.ts'

export async function loader() {
  return api<Cart>('/cart')
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const slug = String(form.get('slug'))
  try {
    switch (form.get('intent')) {
      case 'update':
        await api<Cart>(`/cart/items/${slug}`, { method: 'PUT', body: { quantity: Number(form.get('quantity')) } })
        break
      case 'remove':
        await api<Cart>(`/cart/items/${slug}`, { method: 'DELETE' })
        break
      case 'apply-discount':
        await api<Cart>('/cart/discount', { method: 'PUT', body: { code: form.get('code') } })
        break
      case 'remove-discount':
        await api<Cart>('/cart/discount', { method: 'DELETE' })
        break
    }
    return null
  } catch (error) {
    return formErrors(error)
  }
}

export default function CartPage() {
  const cart = useLoaderData<typeof loader>()
  const errors = useActionData<typeof action>() ?? undefined

  if (cart.lines.length === 0) {
    return (
      <section className="notice-page">
        <h1>Your cart is empty</h1>
        <p>
          <Link to="/">Browse the shop</Link>
        </p>
      </section>
    )
  }

  return (
    <>
      <h1>Cart</h1>
      {cart.notices.map((notice) => (
        <p key={notice} className="notice">
          {notice}
        </p>
      ))}
      <table className="table cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th className="numeric">Price</th>
            <th>Quantity</th>
            <th className="numeric">Total</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {cart.lines.map((line) => (
            <tr key={line.product.slug}>
              <td>
                <Link to={`/products/${line.product.slug}`}>
                  {line.product.emoji} {line.product.name}
                </Link>
              </td>
              <td className="numeric">{formatPrice(line.product.price)}</td>
              <td>
                <Form method="post" className="inline-form" key={line.quantity}>
                  <input type="hidden" name="slug" value={line.product.slug} />
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={line.product.stock}
                    defaultValue={line.quantity}
                    aria-label={`Quantity of ${line.product.name}`}
                  />
                  <button type="submit" name="intent" value="update">
                    Update
                  </button>
                </Form>
              </td>
              <td className="numeric">{formatPrice(line.total)}</td>
              <td>
                <Form method="post">
                  <input type="hidden" name="slug" value={line.product.slug} />
                  <button type="submit" name="intent" value="remove" className="link-button">
                    Remove
                  </button>
                </Form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-footer">
        {cart.discount_code ? (
          <Form method="post" className="inline-form">
            <span>
              Code <strong>{cart.discount_code}</strong> applied
            </span>
            <button type="submit" name="intent" value="remove-discount" className="link-button">
              Remove
            </button>
          </Form>
        ) : (
          <Form method="post" className="discount-form">
            <label htmlFor="code">Discount code</label>
            <div className="inline-form">
              <input id="code" name="code" required />
              <button type="submit" name="intent" value="apply-discount">
                Apply
              </button>
            </div>
            {errors && <p className="field-error">{errors.message}</p>}
          </Form>
        )}
        <div>
          <TotalsTable totals={cart} />
          <Link to="/checkout" className="button primary">
            Checkout
          </Link>
        </div>
      </div>
    </>
  )
}
