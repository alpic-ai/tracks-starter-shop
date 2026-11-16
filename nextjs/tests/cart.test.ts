import { expect, test } from "vitest";
import { addToCart, applyDiscount } from "@/app/(shop)/cart/actions";
import { readCart, summarizeCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { form } from "./helpers";

async function add(slug: string, quantity: number) {
  const product = await prisma.product.findUniqueOrThrow({ where: { slug } });
  return addToCart(null, form({ productId: product.id, quantity }));
}

async function cartSummary() {
  return summarizeCart(await readCart());
}

test("a cart of 2 Ethiopia Yirgacheffe and 1 Ceramic Pour-Over Dripper with WELCOME10 totals €53.50", async () => {
  await add("ethiopia-yirgacheffe", 2);
  await add("pour-over-dripper", 1);

  expect(await applyDiscount(null, form({ code: "welcome10" }))).toBeNull();

  expect(await cartSummary()).toMatchObject({
    discountCode: "WELCOME10",
    subtotal: 5400,
    discount: 540,
    shipping: 490,
    total: 5350,
  });
});

test("adding more than the stock caps the quantity at the stock", async () => {
  await add("brazil-cerrado", 2);

  expect(await add("brazil-cerrado", 5)).toBe("Only 3 in stock: your cart now has 3.");
  expect((await cartSummary()).lines.map((line) => line.quantity)).toEqual([3]);
});

test("SAVE5 is refused under its minimum subtotal and SPRING as inactive", async () => {
  await add("paper-filters", 5);
  expect((await cartSummary()).subtotal).toBe(3000);

  expect(await applyDiscount(null, form({ code: "SAVE5" }))).toBe("SAVE5 needs a subtotal of at least €40.00.");
  expect(await applyDiscount(null, form({ code: "spring" }))).toBe("SPRING is no longer active.");
  expect((await readCart()).discountCode).toBeNull();
});
