import { saveDiscount } from "../actions";
import { DiscountForm } from "../discount-form";

export default function NewDiscountPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New discount code</h1>
      <DiscountForm action={saveDiscount.bind(null, null)} />
    </div>
  );
}
