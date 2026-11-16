import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { saveProduct } from "../actions";
import { ProductForm } from "../product-form";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const id = Number((await params).id);
  const [product, categories] = await Promise.all([
    Number.isInteger(id) ? prisma.product.findUnique({ where: { id } }) : null,
    prisma.category.findMany({ orderBy: { id: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">
        {product.emoji} {product.name}
      </h1>
      <ProductForm action={saveProduct.bind(null, product.id)} categories={categories} product={product} />
    </div>
  );
}
