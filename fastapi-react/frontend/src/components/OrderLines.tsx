import { formatPrice } from '../format.ts'
import type { Order } from '../types.ts'
import TotalsTable from './TotalsTable.tsx'

export default function OrderLines({ order }: { order: Order }) {
  return (
    <>
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th className="numeric">Price</th>
            <th className="numeric">Quantity</th>
            <th className="numeric">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.product_name}>
              <td>{line.product_name}</td>
              <td className="numeric">{formatPrice(line.unit_price)}</td>
              <td className="numeric">{line.quantity}</td>
              <td className="numeric">{formatPrice(line.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <TotalsTable totals={order} />
    </>
  )
}
