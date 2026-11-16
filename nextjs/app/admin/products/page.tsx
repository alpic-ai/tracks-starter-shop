import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export default async function ProductsPage() {
  await connection();
  const products = await prisma.product.findMany({ include: { category: true }, orderBy: { id: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link href="/admin/products/new" className="button">
          New product
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className={product.active ? "" : "text-stone-400"}>
              <td>
                <Link href={`/admin/products/${product.id}`} className="font-medium hover:underline">
                  {product.emoji} {product.name}
                </Link>
              </td>
              <td>{product.category.name}</td>
              <td>{formatPrice(product.price)}</td>
              <td>{product.stock}</td>
              <td>{product.active ? "Active" : "Inactive"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
