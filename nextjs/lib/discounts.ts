import type { DiscountCode } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export type DiscountCheck = { ok: true; code: DiscountCode; amount: number } | { ok: false; error: string };

export function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

function discountFor(code: Pick<DiscountCode, "percentOff" | "amountOff">, subtotal: number) {
  if (code.percentOff !== null) return Math.floor((subtotal * code.percentOff) / 100);
  return Math.min(code.amountOff ?? 0, subtotal);
}

export async function checkDiscountCode(code: string, subtotal: number): Promise<DiscountCheck> {
  const discount = await prisma.discountCode.findUnique({ where: { code: normalizeCode(code) } });
  if (!discount) return { ok: false, error: `${normalizeCode(code)} is not a discount code we know.` };
  if (!discount.active) return { ok: false, error: `${discount.code} is no longer active.` };
  if (subtotal < discount.minimumSubtotal) {
    return {
      ok: false,
      error: `${discount.code} needs a subtotal of at least ${formatPrice(discount.minimumSubtotal)}.`,
    };
  }
  return { ok: true, code: discount, amount: discountFor(discount, subtotal) };
}
