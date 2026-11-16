import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { api } from '../api.ts'
import OrderLines from '../components/OrderLines.tsx'
import StatusBadge from '../components/StatusBadge.tsx'
import { formatDate } from '../format.ts'
import type { Order } from '../types.ts'

export async function loader({ params }: LoaderFunctionArgs) {
  return api<Order>(`/orders/${params.number}`)
}

export default function OrderPage() {
  const order = useLoaderData<typeof loader>()
  return (
    <article className="narrow">
      <h1>
        Order {order.number} <StatusBadge status={order.status} />
      </h1>
      <p>
        Thank you, {order.name}. We sent the confirmation to {order.email}.
      </p>
      <p className="muted">Placed {formatDate(order.created_at)} UTC</p>
      <OrderLines order={order} />
      <h2>Shipping to</h2>
      <address>
        {order.name}
        <br />
        {order.address_line}
        <br />
        {order.postal_code} {order.city}
        <br />
        {order.country}
      </address>
    </article>
  )
}
