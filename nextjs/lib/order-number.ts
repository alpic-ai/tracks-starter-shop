export function formatOrderNumber(number: number) {
  return `BL-${number}`;
}

export function parseOrderNumber(value: string) {
  const match = /^BL-(\d+)$/i.exec(value);
  return match ? Number(match[1]) : null;
}
