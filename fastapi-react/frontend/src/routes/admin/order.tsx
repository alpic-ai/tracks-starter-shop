import {
  Form,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router'
import { api, formErrors } from '../../api.ts'
import FormMessage from '../../components/FormMessage.tsx'
import OrderLines from '../../components/OrderLines.tsx'
import StatusBadge from '../../components/StatusBadge.tsx'
import { formatDate } from '../../format.ts'
import type { AdminOrder, OrderStatus } from '../../types.ts'

const STATUS_ACTIONS: Record<OrderStatus, string> = {
  paid: 'Mark paid',
  shipped: 'Mark shipped',
  delivered: 'Mark delivered',
  cancelled: 'Cancel order',
}

export async function loader({ params }: LoaderFunctionArgs) {
  return api<AdminOrder>(`/admin/orders/${params.number}`)
}

export async function action({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await api<AdminOrder>(`/admin/orders/${params.number}/status`, {
      method: 'POST',
      body: { status: form.get('status') },
    })
    return null
  } catch (error) {
    return formErrors(error)
  }
}

export default function OrderPage() {
  const order = useLoaderData<typeof loader>()
  const errors = useActionData<typeof action>() ?? undefined

  return (
    <>
      <div className="page-heading">
        <h1>
          Order {order.number} <StatusBadge status={order.status} />
        </h1>
        <Form method="post" className="inline-form">
          {order.next_statuses.map((status) => (
            <button
              key={status}
              type="submit"
              name="status"
              value={status}
              className={status === 'cancelled' ? 'danger' : 'primary'}
            >
              {STATUS_ACTIONS[status]}
            </button>
          ))}
        </Form>
      </div>
      <FormMessage errors={errors} />
      <p className="muted">Placed {formatDate(order.created_at)} UTC</p>
      <div className="columns">
        <section>
          <h2>Customer</h2>
          <p>
            {order.name}
            <br />
            <a href={`mailto:${order.email}`}>{order.email}</a>
          </p>
        </section>
        <section>
          <h2>Shipping address</h2>
          <address>
            {order.address_line}
            <br />
            {order.postal_code} {order.city}
            <br />
            {order.country}
          </address>
        </section>
      </div>
      <OrderLines order={order} />
    </>
  )
}
