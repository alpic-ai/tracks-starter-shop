import type { InputHTMLAttributes } from 'react'
import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  type ActionFunctionArgs,
} from 'react-router'
import { api, ApiError, formErrors, type FormErrors } from '../api.ts'
import FieldError from '../components/FieldError.tsx'
import FormMessage from '../components/FormMessage.tsx'
import TotalsTable from '../components/TotalsTable.tsx'
import { formatPrice } from '../format.ts'
import type { Cart, Order } from '../types.ts'

const FIELDS = [
  'email',
  'name',
  'address_line',
  'city',
  'postal_code',
  'country',
  'card_number',
  'card_expiry',
  'card_cvc',
] as const

export async function loader() {
  const cart = await api<Cart>('/cart')
  if (cart.lines.length === 0) return redirect('/cart')
  return cart
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const body = Object.fromEntries(FIELDS.map((field) => [field, String(form.get(field) ?? '')]))
  try {
    const order = await api<Order>('/checkout', { method: 'POST', body })
    return redirect(`/orders/${order.number}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 402) {
      return { message: error.message, fields: { card_number: error.message } }
    }
    return formErrors(error)
  }
}

export default function Checkout() {
  const cart = useLoaderData<typeof loader>()
  const errors = useActionData<typeof action>()
  const paying = useNavigation().state !== 'idle'

  return (
    <>
      <h1>Checkout</h1>
      <div className="checkout">
        <Form method="post" className="stacked-form" noValidate>
          {errors && !errors.fields.card_number && <FormMessage errors={errors} />}
          <fieldset>
            <legend>Contact</legend>
            <Field label="Email" name="email" type="email" autoComplete="email" errors={errors} />
            <Field label="Full name" name="name" autoComplete="name" errors={errors} />
          </fieldset>
          <fieldset>
            <legend>Shipping address</legend>
            <Field label="Address" name="address_line" autoComplete="street-address" errors={errors} />
            <div className="field-row">
              <Field label="City" name="city" autoComplete="address-level2" errors={errors} />
              <Field label="Postal code" name="postal_code" autoComplete="postal-code" errors={errors} />
            </div>
            <Field label="Country" name="country" autoComplete="country-name" errors={errors} />
          </fieldset>
          <fieldset>
            <legend>Card</legend>
            <Field
              label="Card number"
              name="card_number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4242 4242 4242 4242"
              errors={errors}
            />
            <div className="field-row">
              <Field label="Expiry" name="card_expiry" autoComplete="cc-exp" placeholder="MM/YY" errors={errors} />
              <Field label="CVC" name="card_cvc" inputMode="numeric" autoComplete="cc-csc" errors={errors} />
            </div>
          </fieldset>
          <button type="submit" className="primary" disabled={paying}>
            {paying ? 'Paying…' : `Pay ${formatPrice(cart.total)}`}
          </button>
        </Form>
        <aside className="summary">
          <h2>Your order</h2>
          <ul className="summary-lines">
            {cart.lines.map((line) => (
              <li key={line.product.slug}>
                <span>
                  {line.quantity} × {line.product.name}
                </span>
                <span>{formatPrice(line.total)}</span>
              </li>
            ))}
          </ul>
          <TotalsTable totals={cart} />
        </aside>
      </div>
    </>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: (typeof FIELDS)[number]
  errors: FormErrors | undefined
}

function Field({ label, name, errors, ...input }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={Boolean(errors?.fields[name])} {...input} />
      <FieldError errors={errors} name={name} />
    </div>
  )
}
