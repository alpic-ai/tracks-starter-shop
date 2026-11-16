import type { OrderStatus } from "@/app/generated/prisma/client";
import type { Cart } from "@/lib/cart";
import { summarizeCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { orderConfirmedEmail, orderShippedEmail } from "@/lib/emails";
import { charge, type Card } from "@/lib/payment-gateway";

export type Customer = {
  email: string;
  name: string;
  addressLine: string;
  city: string;
  postalCode: string;
  country: string;
};

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly field: "cardNumber" | "form",
  ) {
    super(message);
  }
}

const FIRST_ORDER_NUMBER = 1001;

export async function placeOrder(cart: Cart, customer: Customer, card: Card) {
  const summary = await summarizeCart(cart);
  if (summary.lines.length === 0) throw new CheckoutError("Your cart is empty.", "form");

  return prisma.$transaction(async (tx) => {
    for (const { product, quantity } of summary.lines) {
      const { count } = await tx.product.updateMany({
        where: { id: product.id, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) throw new CheckoutError(`Only a few ${product.name} are left: update your cart.`, "form");
    }

    const payment = await charge({ card, amount: summary.total });
    if (payment.status !== "paid") throw new CheckoutError(payment.message, "cardNumber");

    const { _max } = await tx.order.aggregate({ _max: { number: true } });
    const order = await tx.order.create({
      data: {
        ...customer,
        number: _max.number ? _max.number + 1 : FIRST_ORDER_NUMBER,
        discountCode: summary.discountCode,
        subtotal: summary.subtotal,
        discount: summary.discount,
        shipping: summary.shipping,
        total: summary.total,
        status: "paid",
        lines: {
          create: summary.lines.map(({ product, quantity }) => ({
            productId: product.id,
            name: product.name,
            unitPrice: product.price,
            quantity,
          })),
        },
      },
      include: { lines: true },
    });
    await tx.email.create({ data: orderConfirmedEmail(order) });
    return order;
  });
}

export const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export async function changeOrderStatus(orderId: number, status: OrderStatus) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { lines: true } });
    if (!nextStatuses[order.status].includes(status)) {
      throw new Error(`A ${order.status} order cannot become ${status}.`);
    }
    await tx.order.update({ where: { id: orderId }, data: { status } });
    if (status === "cancelled") {
      for (const line of order.lines) {
        await tx.product.update({ where: { id: line.productId }, data: { stock: { increment: line.quantity } } });
      }
    }
    if (status === "shipped") await tx.email.create({ data: orderShippedEmail(order) });
  });
}
