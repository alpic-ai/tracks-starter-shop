import { Form, Link, useLoaderData, type ActionFunctionArgs } from 'react-router'
import { api } from '../../api.ts'
import { formatPrice } from '../../format.ts'
import type { Discount } from '../../types.ts'

export async function loader() {
  return api<Discount[]>('/admin/discounts')
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const discount = await api<Discount>(`/admin/discounts/${form.get('id')}`)
  await api<Discount>(`/admin/discounts/${discount.id}`, {
    method: 'PUT',
    body: { ...discount, active: !discount.active },
  })
  return null
}

function describeDiscount(discount: Discount): string {
  return discount.percent_off !== null ? `${discount.percent_off}% off` : `${formatPrice(discount.amount_off ?? 0)} off`
}

export default function DiscountsPage() {
  const discounts = useLoaderData<typeof loader>()
  return (
    <>
      <div className="page-heading">
        <h1>Discount codes</h1>
        <Link to="/admin/discounts/new" className="button primary">
          New code
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Discount</th>
            <th className="numeric">Minimum subtotal</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {discounts.map((discount) => (
            <tr key={discount.id} className={discount.active ? undefined : 'inactive'}>
              <td>
                <Link to={`/admin/discounts/${discount.id}`}>{discount.code}</Link>
              </td>
              <td>{describeDiscount(discount)}</td>
              <td className="numeric">{formatPrice(discount.minimum_subtotal)}</td>
              <td>{discount.active ? 'Active' : 'Inactive'}</td>
              <td>
                <Form method="post">
                  <input type="hidden" name="id" value={discount.id} />
                  <button type="submit" className="link-button">
                    {discount.active ? 'Deactivate' : 'Activate'}
                  </button>
                </Form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
