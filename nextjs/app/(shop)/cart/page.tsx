import Link from "next/link";
import { TotalsTable } from "@/components/totals";
import { readCart, summarizeCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { removeDiscount, removeFromCart, updateQuantity } from "./actions";
import { DiscountForm } from "./discount-form";

export default async function CartPage() {
  const summary = await summarizeCart(await readCart());

  if (summary.lines.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Your cart</h1>
        <p className="text-stone-600">Your cart is empty.</p>
        <Link href="/" className="button">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Your cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {summary.lines.map(({ product, quantity, total }) => (
            <li key={product.id} className="flex flex-wrap items-center gap-4 p-4">
              <span className="text-3xl">{product.emoji}</span>
              <div className="flex-1">
                <Link href={`/products/${product.slug}`} className="font-medium hover:underline">
                  {product.name}
                </Link>
                <p className="text-sm text-stone-500">{formatPrice(product.price)} each</p>
              </div>
              <form action={updateQuantity} className="flex items-center gap-2">
                <input type="hidden" name="productId" value={product.id} />
                <input
                  type="number"
                  name="quantity"
                  min={0}
                  defaultValue={quantity}
                  aria-label={`Quantity of ${product.name}`}
                  className="input w-20"
                />
                <button className="button-secondary">Update</button>
                <button formAction={removeFromCart} className="button-secondary">
                  Remove
                </button>
              </form>
              <span className="w-20 text-right font-medium">{formatPrice(total)}</span>
            </li>
          ))}
        </ul>

        <aside className="space-y-4 rounded-lg border border-stone-200 bg-white p-4">
          {summary.discountCode ? (
            <form action={removeDiscount} className="flex items-center justify-between text-sm">
              <span>
                Code <strong>{summary.discountCode}</strong> applied
              </span>
              <button className="button-secondary">Remove</button>
            </form>
          ) : (
            <DiscountForm error={summary.discountError} />
          )}
          <TotalsTable totals={summary} />
          <Link href="/checkout" className="button w-full">
            Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
