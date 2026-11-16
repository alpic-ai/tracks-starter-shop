"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { formatPrice } from "@/lib/format";
import { pay, type CheckoutState } from "./actions";

export function CheckoutForm({ total }: { total: number }) {
  const [state, formAction, pending] = useActionState(pay, {} satisfies CheckoutState);
  const errors = state.errors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {errors.form && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{errors.form[0]}</p>}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-semibold">Contact and shipping</legend>
        <Field label="Email" error={errors.email}>
          <input name="email" type="email" autoComplete="email" defaultValue={values.email} className="input" />
        </Field>
        <Field label="Name" error={errors.name}>
          <input name="name" autoComplete="name" defaultValue={values.name} className="input" />
        </Field>
        <Field label="Address" error={errors.addressLine}>
          <input name="addressLine" autoComplete="address-line1" defaultValue={values.addressLine} className="input" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="City" error={errors.city}>
            <input name="city" autoComplete="address-level2" defaultValue={values.city} className="input" />
          </Field>
          <Field label="Postal code" error={errors.postalCode}>
            <input name="postalCode" autoComplete="postal-code" defaultValue={values.postalCode} className="input" />
          </Field>
          <Field label="Country" error={errors.country}>
            <input name="country" autoComplete="country-name" defaultValue={values.country} className="input" />
          </Field>
        </div>
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="mb-2 font-semibold">Card</legend>
        <Field label="Card number" error={errors.cardNumber}>
          <input
            name="cardNumber"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            className="input"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Expiry" error={errors.expiry}>
            <input name="expiry" autoComplete="cc-exp" placeholder="MM/YY" className="input" />
          </Field>
          <Field label="CVC" error={errors.cvc}>
            <input name="cvc" inputMode="numeric" autoComplete="cc-csc" placeholder="123" className="input" />
          </Field>
        </div>
      </fieldset>
      <button className="button w-full" disabled={pending}>
        Pay {formatPrice(total)}
      </button>
    </form>
  );
}
