import { Link, useLoaderData, useSearchParams, type LoaderFunctionArgs } from 'react-router'
import { api } from '../../api.ts'
import OrdersTable from '../../components/OrdersTable.tsx'
import { ORDER_STATUSES, type OrderSummary } from '../../types.ts'

export async function loader({ request }: LoaderFunctionArgs) {
  return api<OrderSummary[]>(`/admin/orders${new URL(request.url).search}`)
}

export default function OrdersPage() {
  const orders = useLoaderData<typeof loader>()
  const [searchParams] = useSearchParams()
  const current = searchParams.get('status')

  return (
    <>
      <h1>Orders</h1>
      <nav className="filters">
        <Link to="/admin/orders" aria-current={current === null ? 'page' : undefined}>
          All
        </Link>
        {ORDER_STATUSES.map((status) => (
          <Link
            key={status}
            to={`/admin/orders?status=${status}`}
            aria-current={current === status ? 'page' : undefined}
          >
            {status}
          </Link>
        ))}
      </nav>
      <OrdersTable orders={orders} />
    </>
  )
}
