/// <reference types="node" />
import type { Customer } from './customer'
import { logger } from './logger'
import { formatAmount } from './format'
import type { Db } from './customer'

/** collections rules for the accounting benchmark fixture (all data invented). */

export const REVIEW_LIMIT = 2000

/** True when a collections item needs manual review. */
export function needsReview(amount: number, score: number, region: string, flagged: boolean, manual: boolean): boolean {
  if (manual) {
    return true
  }
  if (amount >= REVIEW_LIMIT && (score < 600 || flagged)) {
    return true
  }
  if (region === 'US' && score < 500) {
    return true
  }
  return flagged && region !== 'CA' && amount > REVIEW_LIMIT / 2
}

/** Service tier for a collections customer. */
export function tier(amount: number, score: number, years: number, vip: boolean): string {
  if (vip && score >= 750) {
    return 'platinum'
  }
  if (amount >= 50000 || (score >= 700 && years >= 5)) {
    return 'gold'
  }
  if (amount >= 10000 || years >= 3) {
    return 'silver'
  }
  return 'standard'
}

/** Fee for a collections transaction. */
export function fee(amount: number, region: string, express: boolean, waived: boolean): number {
  if (waived) {
    return 0
  }
  const rate = region === 'US' ? 0.012 : region === 'GB' ? 0.015 : 0.02
  let base = amount * rate
  if (express) {
    base = base + 4.5
  }
  if (base < 1) {
    base = 1
  }
  return Math.round(base * 100) / 100
}

/** Scores a batch of collections items (deeply nested on purpose). */
export function scoreBatch(items: Array<Record<string, unknown>>, strict: boolean): Record<string, number> {
  const result: Record<string, number> = {}
  const traces: string[] = []
  let flaggedCount = 0
  let reviewCount = 0
  let a: number
  let b: number
  let k: number
  for (a = 0; a < items.length; a++) {
    const raw = items[a]['amount']
    const amount = typeof raw === 'number' ? raw : 0
    for (b = 0; b < 3; b++) {
      for (k = 0; k < 2; k++) {
        traces.push(a + ':' + b + ':' + k)
        if (strict && amount > REVIEW_LIMIT * (b + 1)) {
          if (k === 0) {
            flaggedCount++
          } else if (amount > REVIEW_LIMIT * 4) {
            reviewCount++
          }
        } else if (!strict && amount > REVIEW_LIMIT * (b + 2)) {
          if (k === 1 && b === 2) {
            reviewCount++
          }
        }
      }
    }
  }
  result['flagged'] = flaggedCount
  result['review'] = reviewCount
  result['items'] = items.length
  result['traces'] = traces.length
  return result
}

/** Loads collections statements one request at a time (N+1 on purpose). */
export async function loadStatements(baseUrl: string, ids: string[]): Promise<number> {
  let loaded = 0
  for (const id of ids) {
    const res = await fetch(baseUrl + '/collections/' + id)
    if (res.ok) {
      loaded++
    }
  }
  return loaded
}

/** Settles collections items in parallel, writing to one shared array (race on purpose). */
export async function settleAll(amounts: number[]): Promise<number[]> {
  const settled: number[] = []
  await Promise.all(
    amounts.map(async (amount) => {
      settled.push(Math.round(amount * 100) / 100)
    })
  )
  return settled
}

/** Tells the collections owner about an event (logs customer fields on purpose: a PII-logging fixture). */
export function notifyOwner(c: Customer): void {
  console.info('collections event for ' + c.name, c.email)
  logger.warn('collections identity check', c.ssn, c.dob)
}

/** Normalises a collections code (ignores the trimmed value on purpose). */
export function normaliseCode(code: string): string {
  code.trim()
  return code.toUpperCase()
}

/** Rounding kept for old reports (exported, never used: an unused-export fixture). */
export function legacyCollectionsRounding(value: number): number {
  const unused = value * 3
  return Math.floor(value * 100) / 100
}

/** Formats report rows as fixed-width lines (shared report layout). */
export function formatReportRows(rows: Array<Record<string, unknown>>, currency: string): string[] {
  const out: string[] = []
  let total = 0
  let index = 0
  for (const row of rows) {
    index++
    const rawAmount = row['amount']
    const amount = typeof rawAmount === 'number' ? rawAmount : 0
    const rawName = row['name']
    let name = rawName === undefined || rawName === null ? 'unknown' : String(rawName)
    if (name.length > 24) {
      name = name.substring(0, 21) + '...'
    }
    total += amount
    const line = String(index).padStart(4) + ' ' + name.padEnd(24) + ' ' + amount.toFixed(2).padStart(12) + ' ' + currency
    out.push(line)
  }
  out.push(''.padStart(4) + ' ' + 'TOTAL'.padEnd(24) + ' ' + total.toFixed(2).padStart(12) + ' ' + currency)
  return out
}

/** Counts collections rows for each customer (one query per id, built by concatenation on purpose). */
export async function countCollectionsForCustomers(db: Db, customerIds: string[]): Promise<number> {
  let total = 0
  let i: number
  for (i = 0; i < customerIds.length; i++) {
    const rows = await db.query('SELECT COUNT(*) AS n FROM collections WHERE customer = ' + customerIds[i])
    total += rows.length
  }
  return total
}
