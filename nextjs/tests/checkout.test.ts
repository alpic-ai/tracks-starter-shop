import { beforeEach, expect, test } from "vitest";
import { addToCart } from "@/app/(shop)/cart/actions";
import { pay } from "@/app/(shop)/checkout/actions";
import { readCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { form, stockOf } from "./helpers";

const customer = {
  email: "linus@example.com",
  name: "Linus Torvalds",
  addressLine: "1 Main Street",
  city: "Helsinki",
  postalCode: "00100",
  country: "Finland",
  expiry: "12/30",
  cvc: "123",
};

beforeEach(async () => {
  const product = await prisma.product.findUniqueOrThrow({ where: { slug: "ethiopia-yirgacheffe" } });
  await addToCart(null, form({ productId: product.id, quantity: 2 }));
});

test("paying with 4242 4242 4242 4242 creates order BL-1004 as paid", async () => {
  await expect(pay({}, form({ ...customer, cardNumber: "4242 4242 4242 4242" }))).rejects.toMatchObject({
    digest: expect.stringContaining("/orders/BL-1004"),
  });

  const order = await prisma.order.findUniqueOrThrow({ where: { number: 1004 }, include: { lines: true } });
  expect(order).toMatchObject({ status: "paid", subtotal: 3300, shipping: 490, total: 3790 });
  expect(order.lines).toMatchObject([{ name: "Ethiopia Yirgacheffe", unitPrice: 1650, quantity: 2 }]);
  expect(await stockOf("ethiopia-yirgacheffe")).toBe(38);
  expect((await readCart()).lines).toEqual([]);

  const email = await prisma.email.findFirstOrThrow({ where: { subject: "Order BL-1004 confirmed" } });
  expect(email.to).toBe("linus@example.com");
  expect(email.body).toContain("2 × Ethiopia Yirgacheffe  €33.00");
  expect(email.body).toContain("Total €37.90");
});

test("paying with 4000 0000 0000 0002 is declined and changes nothing", async () => {
  const state = await pay({}, form({ ...customer, cardNumber: "4000 0000 0000 0002" }));

  expect(state.errors?.cardNumber).toEqual(["Your card was declined."]);
  expect(await prisma.order.count()).toBe(3);
  expect(await stockOf("ethiopia-yirgacheffe")).toBe(40);
  expect((await readCart()).lines).toEqual([expect.objectContaining({ quantity: 2 })]);
});
