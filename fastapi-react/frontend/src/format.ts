export function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'UTC',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function centsFrom(euros: FormDataEntryValue | null): number {
  return Math.round(Number(euros) * 100)
}
