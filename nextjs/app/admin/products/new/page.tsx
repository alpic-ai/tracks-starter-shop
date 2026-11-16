import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { saveProduct } from "../actions";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await connection();
  const categories = await prisma.category.findMany({ orderBy: { id: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New product</h1>
      <ProductForm action={saveProduct.bind(null, null)} categories={categories} />
    </div>
  );
}
