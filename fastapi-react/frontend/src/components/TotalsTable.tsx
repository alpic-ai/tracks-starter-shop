import { formatPrice } from '../format.ts'
import type { Totals } from '../types.ts'

export default function TotalsTable({ totals }: { totals: Totals }) {
  return (
    <dl className="totals">
      <dt>Subtotal</dt>
      <dd>{formatPrice(totals.subtotal)}</dd>
      {totals.discount_code && (
        <>
          <dt>Discount ({totals.discount_code})</dt>
          <dd>−{formatPrice(totals.discount)}</dd>
        </>
      )}
      <dt>Shipping</dt>
      <dd>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
      <dt className="grand-total">Total</dt>
      <dd className="grand-total">{formatPrice(totals.total)}</dd>
    </dl>
  )
}
