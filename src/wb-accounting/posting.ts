import { pendingTotal } from './settlement'

/** Posting helpers (imports settlement, which imports posting: an import cycle on purpose). */
export function openingBalance(): number {
  return 1250
}

export function postEntries(entries: number[]): number {
  let total = 0
  for (const e of entries) {
    total += e
  }
  return total + pendingTotal(entries)
}
