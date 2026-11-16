import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { toggleDiscount } from "./actions";

export default async function DiscountsPage() {
  await connection();
  const discounts = await prisma.discountCode.findMany({ orderBy: { code: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Discount codes</h1>
        <Link href="/admin/discounts/new" className="button">
          New code
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Discount</th>
            <th>Minimum subtotal</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {discounts.map((discount) => (
            <tr key={discount.id}>
              <td>
                <Link href={`/admin/discounts/${discount.id}`} className="font-medium hover:underline">
                  {discount.code}
                </Link>
              </td>
              <td>
                {discount.percentOff ? `${discount.percentOff}% off` : `${formatPrice(discount.amountOff ?? 0)} off`}
              </td>
              <td>{discount.minimumSubtotal ? formatPrice(discount.minimumSubtotal) : "None"}</td>
              <td>{discount.active ? "Active" : "Inactive"}</td>
              <td className="text-right">
                <form action={toggleDiscount}>
                  <input type="hidden" name="id" value={discount.id} />
                  <button className="button-secondary">{discount.active ? "Deactivate" : "Activate"}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
