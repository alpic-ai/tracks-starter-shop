import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { saveDiscount } from "../actions";
import { DiscountForm } from "../discount-form";

export default async function EditDiscountPage({ params }: PageProps<"/admin/discounts/[id]">) {
  const id = Number((await params).id);
  const discount = Number.isInteger(id) ? await prisma.discountCode.findUnique({ where: { id } }) : null;
  if (!discount) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{discount.code}</h1>
      <DiscountForm action={saveDiscount.bind(null, discount.id)} discount={discount} />
    </div>
  );
}
