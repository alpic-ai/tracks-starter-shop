import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { TotalsTable } from "@/components/totals";
import { prisma } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { formatOrderNumber, parseOrderNumber } from "@/lib/order-number";
import { nextStatuses } from "@/lib/orders";
import { updateOrderStatus } from "../actions";

const statusActions = {
  shipped: "Mark shipped",
  delivered: "Mark delivered",
  cancelled: "Cancel order",
  paid: "Mark paid",
};

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[number]">) {
  const number = parseOrderNumber((await params).number);
  const order = number ? await prisma.order.findUnique({ where: { number }, include: { lines: true } }) : null;
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Order {formatOrderNumber(order.number)}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-stone-500">{formatDate(order.createdAt)} UTC</span>
      </div>

      <form action={updateOrderStatus} className="flex gap-2">
        <input type="hidden" name="orderId" value={order.id} />
        {nextStatuses[order.status].map((status) => (
          <button
            key={status}
            name="status"
            value={status}
            className={status === "cancelled" ? "button-secondary" : "button"}
          >
            {statusActions[status]}
          </button>
        ))}
      </form>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section className="space-y-4 rounded-lg border border-stone-200 bg-white p-4">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit price</th>
                <th>Quantity</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((line) => (
                <tr key={line.id}>
                  <td>{line.name}</td>
                  <td>{formatPrice(line.unitPrice)}</td>
                  <td>{line.quantity}</td>
                  <td>{formatPrice(line.unitPrice * line.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <TotalsTable totals={order} />
        </section>
        <section className="space-y-1 self-start rounded-lg border border-stone-200 bg-white p-4 text-sm">
          <h2 className="mb-2 font-semibold">Customer</h2>
          <p>{order.name}</p>
          <p>{order.email}</p>
          <p className="pt-2">{order.addressLine}</p>
          <p>
            {order.postalCode} {order.city}
          </p>
          <p>{order.country}</p>
        </section>
      </div>
    </div>
  );
}
