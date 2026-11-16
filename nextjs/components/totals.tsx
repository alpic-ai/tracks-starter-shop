import { formatPrice } from "@/lib/format";

type Totals = { subtotal: number; discount: number; discountCode: string | null; shipping: number; total: number };

export function TotalsTable({ totals }: { totals: Totals }) {
  return (
    <dl className="space-y-1 text-sm">
      <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
      {totals.discount > 0 && (
        <Row label={`Discount (${totals.discountCode})`} value={`−${formatPrice(totals.discount)}`} />
      )}
      <Row label="Shipping" value={totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)} />
      <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold">
        <dt>Total</dt>
        <dd>{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-stone-600">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
