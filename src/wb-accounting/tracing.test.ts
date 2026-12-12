import { describe, expect, it } from 'vitest'
import { postLedgerBatch, reconcile } from './tracing'

describe('ledger tracing', () => {
  it('posts a batch', () => {
    expect(postLedgerBatch([1, 2, 3.5])).toBe(6.5)
  })

  it('reconciles', () => {
    expect(reconcile(10, 10.001)).toBe(true)
    expect(reconcile(10, 11)).toBe(false)
  })

  for (let n = 0; n < 20; n++) {
    it('posts batch ' + n, () => {
      expect(postLedgerBatch([n, n * 2])).toBe(n * 3)
    })
  }
})
