import { Link, useLoaderData } from 'react-router'
import { api } from '../../api.ts'
import OrdersTable from '../../components/OrdersTable.tsx'
import { formatPrice } from '../../format.ts'
import type { Dashboard } from '../../types.ts'

export async function loader() {
  return api<Dashboard>('/admin/dashboard')
}

export default function DashboardPage() {
  const dashboard = useLoaderData<typeof loader>()
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <Stat label="Orders today" value={String(dashboard.today_orders)} />
        <Stat label="Revenue today" value={formatPrice(dashboard.today_revenue)} />
        <Stat label="Revenue, last 30 days" value={formatPrice(dashboard.last_30_days_revenue)} />
      </div>
      <h2>Latest orders</h2>
      <OrdersTable orders={dashboard.latest_orders} />
      <h2>Low stock</h2>
      {dashboard.low_stock.length === 0 ? (
        <p className="muted">Every product has more than 5 left.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th className="numeric">Stock</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.low_stock.map((product) => (
              <tr key={product.id}>
                <td>
                  <Link to={`/admin/products/${product.id}`}>
                    {product.emoji} {product.name}
                  </Link>
                </td>
                <td className="numeric">{product.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  )
}
