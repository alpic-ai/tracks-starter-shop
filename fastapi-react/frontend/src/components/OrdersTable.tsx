import { Link } from 'react-router'
import { formatDate, formatPrice } from '../format.ts'
import type { OrderSummary } from '../types.ts'
import StatusBadge from './StatusBadge.tsx'

export default function OrdersTable({ orders }: { orders: OrderSummary[] }) {
  if (orders.length === 0) return <p className="muted">No orders.</p>
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Order</th>
          <th>Placed (UTC)</th>
          <th>Customer</th>
          <th className="numeric">Total</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.number}>
            <td>
              <Link to={`/admin/orders/${order.number}`}>{order.number}</Link>
            </td>
            <td>{formatDate(order.created_at)}</td>
            <td>
              {order.name} <span className="muted">{order.email}</span>
            </td>
            <td className="numeric">{formatPrice(order.total)}</td>
            <td>
              <StatusBadge status={order.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
