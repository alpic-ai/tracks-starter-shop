import { notFound } from "next/navigation";
import { LineItems } from "@/components/line-items";
import { StatusBadge } from "@/components/status-badge";
import { TotalsTable } from "@/components/totals";
import { prisma } from "@/lib/db";
import { formatOrderNumber, parseOrderNumber } from "@/lib/order-number";

export default async function OrderPage({ params }: PageProps<"/orders/[number]">) {
  const number = parseOrderNumber((await params).number);
  const order = number ? await prisma.order.findUnique({ where: { number }, include: { lines: true } }) : null;
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Thank you, {order.name.split(" ")[0]}!</h1>
        <p className="text-stone-600">
          Order {formatOrderNumber(order.number)} <StatusBadge status={order.status} />. A confirmation is on its way to{" "}
          {order.email}.
        </p>
      </div>
      <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-4">
        <LineItems lines={order.lines.map((line) => ({ ...line, total: line.unitPrice * line.quantity }))} />
        <TotalsTable totals={order} />
      </div>
      <p className="text-sm text-stone-600">
        Shipping to {order.addressLine}, {order.postalCode} {order.city}, {order.country}
      </p>
    </div>
  );
}
