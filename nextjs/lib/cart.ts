import { cookies } from "next/headers";
import * as z from "zod";
import type { Product } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { checkDiscountCode } from "@/lib/discounts";

const SHIPPING = 490;
const FREE_SHIPPING_FROM = 5000;
const COOKIE = "cart";

const cartSchema = z.object({
  lines: z.array(z.object({ productId: z.int(), quantity: z.int().positive() })),
  discountCode: z.string().nullable(),
});

export type Cart = z.infer<typeof cartSchema>;

const emptyCart: Cart = { lines: [], discountCode: null };

export async function readCart(): Promise<Cart> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return emptyCart;
  try {
    return cartSchema.parse(JSON.parse(value));
  } catch {
    return emptyCart;
  }
}

export async function saveCart(cart: Cart) {
  (await cookies()).set(COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCart() {
  (await cookies()).delete(COOKIE);
}

export function quantityIn(cart: Cart, productId: number) {
  return cart.lines.find((line) => line.productId === productId)?.quantity ?? 0;
}

export function withQuantity(cart: Cart, productId: number, quantity: number): Cart {
  if (quantity <= 0) return { ...cart, lines: cart.lines.filter((line) => line.productId !== productId) };
  if (quantityIn(cart, productId) === 0) return { ...cart, lines: [...cart.lines, { productId, quantity }] };
  return {
    ...cart,
    lines: cart.lines.map((line) => (line.productId === productId ? { productId, quantity } : line)),
  };
}

function shippingFor(discountedSubtotal: number) {
  return discountedSubtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
}

type CartLine = { product: Product; quantity: number; total: number };

export async function summarizeCart(cart: Cart) {
  const products = await prisma.product.findMany({
    where: { id: { in: cart.lines.map((line) => line.productId) }, active: true },
  });
  const lines: CartLine[] = cart.lines.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return product ? [{ product, quantity: line.quantity, total: product.price * line.quantity }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const check = cart.discountCode ? await checkDiscountCode(cart.discountCode, subtotal) : null;
  const discount = check?.ok ? check.amount : 0;
  const shipping = shippingFor(subtotal - discount);
  return {
    lines,
    discountCode: check?.ok ? check.code.code : null,
    discountError: check && !check.ok ? check.error : null,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}
