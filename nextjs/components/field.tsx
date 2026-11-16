import type { ReactNode } from "react";

export function Field({ label, error, children }: { label: string; error?: string[]; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {error && <p className="text-sm text-red-700">{error[0]}</p>}
    </label>
  );
}
