"use server";

import { quantityIn, readCart, saveCart, summarizeCart, withQuantity } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { checkDiscountCode, normalizeCode } from "@/lib/discounts";

function numberField(formData: FormData, name: string) {
  return Math.floor(Number(formData.get(name)));
}

export async function addToCart(_message: string | null, formData: FormData) {
  const quantity = Math.max(1, numberField(formData, "quantity") || 1);
  const product = await prisma.product.findFirst({ where: { id: numberField(formData, "productId"), active: true } });
  if (!product) return "This product is no longer available.";

  const cart = await readCart();
  const wanted = quantityIn(cart, product.id) + quantity;
  const capped = Math.min(wanted, product.stock);
  if (capped === 0) return `${product.name} is out of stock.`;

  await saveCart(withQuantity(cart, product.id, capped));
  return capped < wanted
    ? `Only ${product.stock} in stock: your cart now has ${capped}.`
    : `Added to your cart (${capped} in total).`;
}

export async function updateQuantity(formData: FormData) {
  const productId = numberField(formData, "productId");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  const quantity = Math.min(Math.max(0, numberField(formData, "quantity") || 0), product?.stock ?? 0);
  await saveCart(withQuantity(await readCart(), productId, quantity));
}

export async function removeFromCart(formData: FormData) {
  await saveCart(withQuantity(await readCart(), numberField(formData, "productId"), 0));
}

export async function applyDiscount(_error: string | null, formData: FormData) {
  const code = String(formData.get("code") ?? "");
  if (!code.trim()) return "Enter a discount code.";
  const cart = await readCart();
  const { subtotal } = await summarizeCart(cart);
  const check = await checkDiscountCode(code, subtotal);
  if (!check.ok) return check.error;
  await saveCart({ ...cart, discountCode: normalizeCode(code) });
  return null;
}

export async function removeDiscount() {
  await saveCart({ ...(await readCart()), discountCode: null });
}
