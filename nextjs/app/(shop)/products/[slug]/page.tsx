import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { AddToCartForm } from "./add-to-cart-form";

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({ where: { slug, active: true }, include: { category: true } });
  if (!product) notFound();

  return (
    <div className="grid gap-8 sm:grid-cols-[12rem_1fr]">
      <div className="flex aspect-square items-center justify-center rounded-lg border border-stone-200 bg-white text-8xl">
        {product.emoji}
      </div>
      <div className="space-y-4">
        <p className="text-sm text-stone-500">{product.category.name}</p>
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <p className="text-xl">{formatPrice(product.price)}</p>
        <p className="max-w-prose text-stone-700">{product.description}</p>
        {product.stock === 0 ? (
          <p className="font-medium text-red-700">Out of stock</p>
        ) : (
          <>
            <p className="text-sm text-stone-600">{product.stock} left in stock</p>
            <AddToCartForm productId={product.id} />
          </>
        )}
      </div>
    </div>
  );
}
