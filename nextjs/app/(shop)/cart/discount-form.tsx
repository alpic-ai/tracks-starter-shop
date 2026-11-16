"use client";

import { useActionState } from "react";
import { applyDiscount } from "./actions";

export function DiscountForm({ error }: { error: string | null }) {
  const [actionError, formAction, pending] = useActionState(applyDiscount, null);
  const message = actionError ?? error;

  return (
    <form action={formAction} className="space-y-1">
      <div className="flex gap-2">
        <input name="code" placeholder="Discount code" aria-label="Discount code" className="input" />
        <button className="button-secondary" disabled={pending}>
          Apply
        </button>
      </div>
      {message && <p className="text-sm text-red-700">{message}</p>}
    </form>
  );
}
