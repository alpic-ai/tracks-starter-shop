import Form from "next/form";
import Link from "next/link";
import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export default async function CatalogPage({ searchParams }: PageProps<"/">) {
  const { category, q } = await searchParams;
  const categorySlug = typeof category === "string" ? category : undefined;
  const query = typeof q === "string" ? q.trim() : "";

  const where: Prisma.ProductWhereInput = { active: true };
  if (categorySlug) where.category = { slug: categorySlug };
  if (query) where.name = { contains: query };

  const [products, selectedCategory] = await Promise.all([
    prisma.product.findMany({ where, orderBy: { id: "asc" } }),
    categorySlug ? prisma.category.findUnique({ where: { slug: categorySlug } }) : null,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">{selectedCategory?.name ?? "All products"}</h1>
        <Form action="/" className="flex gap-2">
          {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
          <input name="q" defaultValue={query} placeholder="Search by name" className="input w-56" />
          <button className="button">Search</button>
        </Form>
      </div>

      {products.length === 0 ? (
        <p className="text-stone-600">No products match.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                href={`/products/${product.slug}`}
                className="block rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
              >
                <div className="mb-3 text-5xl">{product.emoji}</div>
                <div className="font-medium">{product.name}</div>
                <div className="mt-1 flex justify-between text-sm">
                  <span>{formatPrice(product.price)}</span>
                  {product.stock === 0 && <span className="text-red-700">Out of stock</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
