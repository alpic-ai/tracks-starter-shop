import Link from "next/link";
import { LineItems } from "@/components/line-items";
import { TotalsTable } from "@/components/totals";
import { readCart, summarizeCart } from "@/lib/cart";
import { CheckoutForm } from "./checkout-form";

export default async function CheckoutPage() {
  const summary = await summarizeCart(await readCart());
  if (summary.lines.length === 0) {
    return (
      <p className="text-stone-600">
        Your cart is empty.{" "}
        <Link href="/" className="underline">
          Browse products
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <CheckoutForm total={summary.total} />
        <aside className="space-y-4 self-start rounded-lg border border-stone-200 bg-white p-4">
          <h2 className="font-semibold">Order summary</h2>
          <LineItems
            lines={summary.lines.map(({ product, quantity, total }) => ({
              id: product.id,
              name: product.name,
              quantity,
              total,
            }))}
          />
          {summary.discountError && <p className="text-sm text-red-700">{summary.discountError}</p>}
          <TotalsTable totals={summary} />
        </aside>
      </div>
    </div>
  );
}
