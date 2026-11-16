"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { Prisma } from "@/app/generated/prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { parsePrice } from "@/lib/format";
import { formValues, type FormState } from "@/lib/forms";

const productSchema = z.object({
  name: z.string().trim().min(1, "Enter a name."),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, digits and dashes."),
  description: z.string().trim().min(1, "Enter a description."),
  emoji: z.string().trim().min(1, "Enter an emoji."),
  price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price in euros, like 12.50.")
    .transform(parsePrice),
  stock: z.coerce.number().int("Enter a whole number.").min(0, "Stock cannot be negative."),
  categoryId: z.coerce.number().int(),
  active: z
    .literal("on")
    .optional()
    .transform((value) => value === "on"),
});

export type ProductFormState = FormState<keyof z.input<typeof productSchema>>;

export async function saveProduct(
  productId: number | null,
  _state: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const values = formValues(formData);
  const result = productSchema.safeParse(values);
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, values };

  try {
    if (productId) await prisma.product.update({ where: { id: productId }, data: result.data });
    else await prisma.product.create({ data: result.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { errors: { slug: ["Another product already uses this slug."] }, values };
    }
    throw error;
  }
  redirect("/admin/products");
}
