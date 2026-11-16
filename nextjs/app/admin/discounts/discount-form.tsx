"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { DiscountCode } from "@/app/generated/prisma/browser";
import { Field } from "@/components/field";
import type { DiscountFormState } from "./actions";

type Props = {
  action: (state: DiscountFormState, formData: FormData) => Promise<DiscountFormState>;
  discount?: DiscountCode;
};

export function DiscountForm({ action, discount }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const values = state.values ?? {
    code: discount?.code,
    kind: discount?.amountOff ? "amount" : "percent",
    value: discount?.amountOff ? (discount.amountOff / 100).toFixed(2) : discount?.percentOff?.toString(),
    minimumSubtotal: ((discount?.minimumSubtotal ?? 0) / 100).toFixed(2),
    active: !discount || discount.active ? "on" : undefined,
  };

  return (
    <form action={formAction} className="max-w-md space-y-4">
      <Field label="Code" error={errors.code}>
        <input name="code" defaultValue={values.code} className="input uppercase" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Type" error={errors.kind}>
          <select name="kind" defaultValue={values.kind} className="input">
            <option value="percent">Percent off</option>
            <option value="amount">Amount off (€)</option>
          </select>
        </Field>
        <Field label="Value" error={errors.value}>
          <input name="value" inputMode="decimal" defaultValue={values.value} className="input" />
        </Field>
      </div>
      <Field label="Minimum subtotal (€)" error={errors.minimumSubtotal}>
        <input name="minimumSubtotal" inputMode="decimal" defaultValue={values.minimumSubtotal} className="input" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={values.active === "on"} />
        Active
      </label>
      <div className="flex gap-3">
        <button className="button" disabled={pending}>
          Save
        </button>
        <Link href="/admin/discounts" className="button-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
