import {
  Form,
  Link,
  redirect,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router'
import { api, formErrors } from '../../api.ts'
import FieldError from '../../components/FieldError.tsx'
import FormMessage from '../../components/FormMessage.tsx'
import { centsFrom } from '../../format.ts'
import type { Discount } from '../../types.ts'

export async function loader({ params }: LoaderFunctionArgs) {
  return params.id ? api<Discount>(`/admin/discounts/${params.id}`) : null
}

export async function action({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const percent = form.get('kind') === 'percent'
  const body = {
    code: form.get('code'),
    percent_off: percent ? Number(form.get('value')) : null,
    amount_off: percent ? null : centsFrom(form.get('value')),
    minimum_subtotal: centsFrom(form.get('minimum_subtotal')),
    active: form.get('active') === 'on',
  }
  try {
    await api<Discount>(params.id ? `/admin/discounts/${params.id}` : '/admin/discounts', {
      method: params.id ? 'PUT' : 'POST',
      body,
    })
    return redirect('/admin/discounts')
  } catch (error) {
    return formErrors(error)
  }
}

export default function DiscountFormPage() {
  const discount = useLoaderData<typeof loader>()
  const errors = useActionData<typeof action>()
  const amountOff = discount?.amount_off ?? null
  const value = amountOff === null ? (discount?.percent_off ?? undefined) : (amountOff / 100).toFixed(2)

  return (
    <>
      <h1>{discount ? `Edit ${discount.code}` : 'New discount code'}</h1>
      <Form method="post" className="stacked-form narrow">
        <FormMessage errors={errors} />
        <div className="field">
          <label htmlFor="code">Code</label>
          <input id="code" name="code" defaultValue={discount?.code} className="uppercase" required />
          <FieldError errors={errors} name="code" />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="kind">Kind</label>
            <select id="kind" name="kind" defaultValue={amountOff === null ? 'percent' : 'amount'}>
              <option value="percent">Percent off</option>
              <option value="amount">Amount off (€)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="value">Value</label>
            <input id="value" name="value" type="number" min="0" step="0.01" defaultValue={value} required />
            <FieldError errors={errors} name="percent_off" />
            <FieldError errors={errors} name="amount_off" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="minimum_subtotal">Minimum subtotal (€)</label>
          <input
            id="minimum_subtotal"
            name="minimum_subtotal"
            type="number"
            min="0"
            step="0.01"
            defaultValue={((discount?.minimum_subtotal ?? 0) / 100).toFixed(2)}
            required
          />
          <FieldError errors={errors} name="minimum_subtotal" />
        </div>
        <label className="checkbox">
          <input type="checkbox" name="active" defaultChecked={discount?.active ?? true} /> Active
        </label>
        <div className="form-actions">
          <button type="submit" className="primary">
            {discount ? 'Save' : 'Create code'}
          </button>
          <Link to="/admin/discounts">Cancel</Link>
        </div>
      </Form>
    </>
  )
}
