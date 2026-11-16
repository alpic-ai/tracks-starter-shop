"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { clearCart, readCart } from "@/lib/cart";
import { formValues, type FormState } from "@/lib/forms";
import { formatOrderNumber } from "@/lib/order-number";
import { CheckoutError, placeOrder } from "@/lib/orders";

const checkoutSchema = z.object({
  email: z.email("Enter a valid email address."),
  name: z.string().trim().min(1, "Enter your name."),
  addressLine: z.string().trim().min(1, "Enter your address."),
  city: z.string().trim().min(1, "Enter your city."),
  postalCode: z.string().trim().min(1, "Enter your postal code."),
  country: z.string().trim().min(1, "Enter your country."),
  cardNumber: z.string().trim().min(1, "Enter your card number."),
  expiry: z
    .string()
    .trim()
    .regex(/^\d{2}\/\d{2}$/, "Use MM/YY."),
  cvc: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, "Enter the 3 or 4 digits on the back of your card."),
});

type CheckoutField = keyof z.infer<typeof checkoutSchema>;
export type CheckoutState = FormState<CheckoutField>;

export async function pay(_state: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values = formValues(formData);
  const result = checkoutSchema.safeParse(values);
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, values };

  const { cardNumber, expiry, cvc, ...customer } = result.data;
  let orderNumber: number;
  try {
    const order = await placeOrder(await readCart(), customer, { number: cardNumber, expiry, cvc });
    orderNumber = order.number;
  } catch (error) {
    if (error instanceof CheckoutError) return { errors: { [error.field]: [error.message] }, values };
    throw error;
  }

  await clearCart();
  redirect(`/orders/${formatOrderNumber(orderNumber)}`);
}
