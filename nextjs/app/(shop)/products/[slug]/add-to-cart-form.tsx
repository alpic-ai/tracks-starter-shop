"use client";

import { useActionState } from "react";
import { addToCart } from "@/app/(shop)/cart/actions";

export function AddToCartForm({ productId }: { productId: number }) {
  const [message, formAction, pending] = useActionState(addToCart, null);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="productId" value={productId} />
      <div className="flex items-end gap-3">
        <label className="space-y-1">
          <span className="block text-sm font-medium text-stone-700">Quantity</span>
          <input type="number" name="quantity" min={1} defaultValue={1} className="input w-20" />
        </label>
        <button className="button" disabled={pending}>
          Add to cart
        </button>
      </div>
      {message && (
        <p role="status" className="text-sm text-stone-700">
          {message}
        </p>
      )}
    </form>
  );
}
