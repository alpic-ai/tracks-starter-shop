export function formatPrice(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}

export function parsePrice(euros: string) {
  return Math.round(Number(euros) * 100);
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 16).replace("T", " ");
}
