import { formatPrice } from "@/lib/format";

type LineItem = { id: number; name: string; quantity: number; total: number };

export function LineItems({ lines }: { lines: LineItem[] }) {
  return (
    <ul className="space-y-1 text-sm">
      {lines.map((line) => (
        <li key={line.id} className="flex justify-between gap-2">
          <span>
            {line.quantity} × {line.name}
          </span>
          <span>{formatPrice(line.total)}</span>
        </li>
      ))}
    </ul>
  );
}
