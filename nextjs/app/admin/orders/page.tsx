import Link from "next/link";
import * as z from "zod";
import { OrderStatus } from "@/app/generated/prisma/enums";
import { OrdersTable } from "@/components/orders-table";
import { prisma } from "@/lib/db";

const statuses = Object.values(OrderStatus);

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { status } = await searchParams;
  const selected = z.enum(OrderStatus).safeParse(status).data;
  const orders = await prisma.order.findMany({ where: { status: selected }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <nav className="flex flex-wrap gap-2 text-sm">
        <FilterLink href="/admin/orders" active={!selected} label="All" />
        {statuses.map((value) => (
          <FilterLink key={value} href={`/admin/orders?status=${value}`} active={selected === value} label={value} />
        ))}
      </nav>
      <OrdersTable orders={orders} />
    </div>
  );
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 ${active ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}
    >
      {label}
    </Link>
  );
}
