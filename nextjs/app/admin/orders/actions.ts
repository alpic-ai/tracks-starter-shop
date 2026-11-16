"use server";

import { refresh } from "next/cache";
import * as z from "zod";
import { OrderStatus } from "@/app/generated/prisma/enums";
import { requireAdmin } from "@/lib/admin-auth";
import { changeOrderStatus } from "@/lib/orders";

const statusChange = z.object({
  orderId: z.coerce.number().int(),
  status: z.enum(OrderStatus),
});

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const { orderId, status } = statusChange.parse(Object.fromEntries(formData));
  await changeOrderStatus(orderId, status);
  refresh();
}
