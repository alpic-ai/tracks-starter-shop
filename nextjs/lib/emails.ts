import type { Order, OrderLine } from "@/app/generated/prisma/client";
import { formatPrice } from "@/lib/format";
import { formatOrderNumber } from "@/lib/order-number";

function greeting(order: Order) {
  return `Hi ${order.name.split(" ")[0]},`;
}

export function orderConfirmedEmail(order: Order & { lines: OrderLine[] }) {
  const number = formatOrderNumber(order.number);
  const lines = order.lines.map(
    (line) => `${line.quantity} × ${line.name}  ${formatPrice(line.unitPrice * line.quantity)}`,
  );
  const totals = [
    `Subtotal ${formatPrice(order.subtotal)}`,
    ...(order.discountCode ? [`Discount (${order.discountCode}) −${formatPrice(order.discount)}`] : []),
    `Shipping ${formatPrice(order.shipping)}`,
    `Total ${formatPrice(order.total)}`,
  ];
  return {
    to: order.email,
    subject: `Order ${number} confirmed`,
    body: [
      greeting(order),
      `Thanks for your order ${number}.`,
      lines.join("\n"),
      totals.join("\n"),
      "Bean & Leaf",
    ].join("\n\n"),
  };
}

export function orderShippedEmail(order: Order) {
  const number = formatOrderNumber(order.number);
  return {
    to: order.email,
    subject: `Order ${number} shipped`,
    body: [greeting(order), `Your order ${number} is on its way.`, "Bean & Leaf"].join("\n\n"),
  };
}
