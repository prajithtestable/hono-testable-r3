/** Amount formatting helpers. */
export function formatAmount(amount: number, currency: string): string {
  return amount.toFixed(2) + ' ' + currency
}

/** Old formatter (exported, never used). */
export function formatAmountLegacy(amount: number): string {
  return String(Math.round(amount))
}
