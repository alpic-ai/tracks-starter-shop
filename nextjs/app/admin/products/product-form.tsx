"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Category, Product } from "@/app/generated/prisma/browser";
import { Field } from "@/components/field";
import type { ProductFormState } from "./actions";

type Props = {
  action: (state: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  categories: Category[];
  product?: Product;
};

export function ProductForm({ action, categories, product }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const values = state.values ?? {
    name: product?.name,
    slug: product?.slug,
    description: product?.description,
    emoji: product?.emoji,
    price: product ? (product.price / 100).toFixed(2) : undefined,
    stock: product ? String(product.stock) : undefined,
    categoryId: product ? String(product.categoryId) : undefined,
    active: !product || product.active ? "on" : undefined,
  };

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
        <Field label="Name" error={errors.name}>
          <input name="name" defaultValue={values.name} className="input" />
        </Field>
        <Field label="Emoji" error={errors.emoji}>
          <input name="emoji" defaultValue={values.emoji} className="input" />
        </Field>
      </div>
      <Field label="Slug" error={errors.slug}>
        <input name="slug" defaultValue={values.slug} className="input" />
      </Field>
      <Field label="Description" error={errors.description}>
        <textarea name="description" rows={3} defaultValue={values.description} className="input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price (€)" error={errors.price}>
          <input name="price" inputMode="decimal" defaultValue={values.price} className="input" />
        </Field>
        <Field label="Stock" error={errors.stock}>
          <input name="stock" type="number" min={0} defaultValue={values.stock} className="input" />
        </Field>
        <Field label="Category" error={errors.categoryId}>
          <select name="categoryId" defaultValue={values.categoryId} className="input">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={values.active === "on"} />
        Active (shown in the shop)
      </label>
      <div className="flex gap-3">
        <button className="button" disabled={pending}>
          Save
        </button>
        <Link href="/admin/products" className="button-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
