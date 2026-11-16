import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { updateOrderStatus } from "@/app/admin/orders/actions";
import { prisma } from "@/lib/db";
import { proxy } from "@/proxy";
import { form, stockOf, signInAsAdmin } from "./helpers";

function orderNumbered(number: number) {
  return prisma.order.findUniqueOrThrow({ where: { number } });
}

test("cancelling a paid order puts its stock back; a shipped order cannot be cancelled", async () => {
  signInAsAdmin();
  const paid = await orderNumbered(1003);
  const shipped = await orderNumbered(1002);

  await updateOrderStatus(form({ orderId: paid.id, status: "cancelled" }));

  expect((await orderNumbered(1003)).status).toBe("cancelled");
  expect(await stockOf("sencha-uji")).toBe(26);
  expect(await stockOf("stoneware-mug")).toBe(26);

  await expect(updateOrderStatus(form({ orderId: shipped.id, status: "cancelled" }))).rejects.toThrow(
    "A shipped order cannot become cancelled.",
  );
  expect((await orderNumbered(1002)).status).toBe("shipped");
  expect(await stockOf("burr-grinder")).toBe(4);
});

test("/admin answers 401 without the password", () => {
  expect(proxy(new NextRequest("http://localhost/admin")).status).toBe(401);

  const signedIn = new NextRequest("http://localhost/admin", {
    headers: { authorization: `Basic ${btoa("admin:admin")}` },
  });
  expect(proxy(signedIn).status).toBe(200);
});
