import Link from "next/link";
import type { Order } from "@/app/generated/prisma/client";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, formatPrice } from "@/lib/format";
import { formatOrderNumber } from "@/lib/order-number";

export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p className="text-sm text-stone-600">No orders.</p>;

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Order</th>
          <th>Date</th>
          <th>Customer</th>
          <th>Total</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td>
              <Link href={`/admin/orders/${formatOrderNumber(order.number)}`} className="font-medium hover:underline">
                {formatOrderNumber(order.number)}
              </Link>
            </td>
            <td>{formatDate(order.createdAt)}</td>
            <td>{order.name}</td>
            <td>{formatPrice(order.total)}</td>
            <td>
              <StatusBadge status={order.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
