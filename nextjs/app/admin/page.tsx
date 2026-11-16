import Link from "next/link";
import { connection } from "next/server";
import { OrdersTable } from "@/components/orders-table";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";

const DAY = 24 * 60 * 60 * 1000;

async function revenueSince(since: Date) {
  const { _sum, _count } = await prisma.order.aggregate({
    where: { createdAt: { gte: since }, status: { not: "cancelled" } },
    _sum: { total: true },
    _count: true,
  });
  return { orders: _count, revenue: _sum.total ?? 0 };
}

export default async function DashboardPage() {
  await connection();
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const [today, lastThirtyDays, latestOrders, lowStock] = await Promise.all([
    revenueSince(startOfToday),
    revenueSince(new Date(now.getTime() - 30 * DAY)),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.product.findMany({ where: { stock: { lte: 5 } }, orderBy: { stock: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Orders today" value={String(today.orders)} />
        <Stat label="Revenue today" value={formatPrice(today.revenue)} />
        <Stat label="Revenue, last 30 days" value={formatPrice(lastThirtyDays.revenue)} />
      </div>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Latest orders</h2>
        <OrdersTable orders={latestOrders} />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Low stock</h2>
        {lowStock.length === 0 ? (
          <p className="text-sm text-stone-600">Every product has more than 5 left.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {lowStock.map((product) => (
              <li key={product.id}>
                <Link href={`/admin/products/${product.id}`} className="hover:underline">
                  {product.emoji} {product.name}
                </Link>{" "}
                <span className={product.stock === 0 ? "text-red-700" : "text-stone-600"}>{product.stock} left</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
