import { openingBalance } from './posting'

/** Settlement helpers (imports posting: an import cycle on purpose). */
export function pendingTotal(entries: number[]): number {
  let negatives = 0
  for (const e of entries) {
    if (e < 0) {
      negatives += e
    }
  }
  return Math.round((openingBalance() + negatives) * 100) / 100
}
