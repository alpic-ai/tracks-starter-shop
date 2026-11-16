"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { Prisma } from "@/app/generated/prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { normalizeCode } from "@/lib/discounts";
import { parsePrice } from "@/lib/format";
import { formValues, type FormState } from "@/lib/forms";

const EUROS = /^\d+(\.\d{1,2})?$/;
const EUROS_MESSAGE = "Enter an amount in euros, like 5.00.";

const discountSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9]+$/, "Use letters and digits only.")
      .transform(normalizeCode),
    kind: z.enum(["percent", "amount"]),
    value: z.string().trim(),
    minimumSubtotal: z.string().trim().regex(EUROS, EUROS_MESSAGE).transform(parsePrice),
    active: z
      .literal("on")
      .optional()
      .transform((value) => value === "on"),
  })
  .transform(({ kind, value, ...discount }, context) => {
    if (kind === "percent") {
      const percent = Number(value);
      if (!Number.isInteger(percent) || percent < 1 || percent > 100) {
        context.addIssue({ code: "custom", path: ["value"], message: "Enter a whole percent from 1 to 100." });
        return z.NEVER;
      }
      return { ...discount, percentOff: percent, amountOff: null };
    }
    if (!EUROS.test(value) || parsePrice(value) === 0) {
      context.addIssue({ code: "custom", path: ["value"], message: EUROS_MESSAGE });
      return z.NEVER;
    }
    return { ...discount, percentOff: null, amountOff: parsePrice(value) };
  });

export type DiscountFormState = FormState<keyof z.input<typeof discountSchema>>;

export async function saveDiscount(
  discountId: number | null,
  _state: DiscountFormState,
  formData: FormData,
): Promise<DiscountFormState> {
  await requireAdmin();
  const values = formValues(formData);
  const result = discountSchema.safeParse(values);
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, values };

  try {
    if (discountId) await prisma.discountCode.update({ where: { id: discountId }, data: result.data });
    else await prisma.discountCode.create({ data: result.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { errors: { code: ["This code already exists."] }, values };
    }
    throw error;
  }
  redirect("/admin/discounts");
}

export async function toggleDiscount(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const discount = await prisma.discountCode.findUniqueOrThrow({ where: { id } });
  await prisma.discountCode.update({ where: { id }, data: { active: !discount.active } });
  refresh();
}
