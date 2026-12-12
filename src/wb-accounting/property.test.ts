import fc from 'fast-check'
import { describe, it } from 'vitest'
import { fee as billingFee, needsReview, tier } from './billing-rules'
import { fee as ledgerFee } from './ledger-rules'
import { scoreBatch } from './risk-rules'

describe('accounting properties', () => {
  it('fees are never below the minimum unless waived', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        fc.constantFrom('US', 'GB', 'DE', 'CA'),
        fc.boolean(),
        (amount, region, express) => billingFee(amount, region, express, false) >= 1
      )
    )
  })

  it('waived fees are zero', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1e6, noNaN: true }), fc.string(), (amount, region) => ledgerFee(amount, region, true, true) === 0)
    )
  })

  it('tier is always one of four names', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), fc.integer({ min: 300, max: 850 }), fc.nat(40), fc.boolean(), (a, s, y, v) =>
        ['platinum', 'gold', 'silver', 'standard'].includes(tier(a, s, y, v))
      )
    )
  })

  it('manual review always wins', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1e6, noNaN: true }), fc.integer(), fc.string(), fc.boolean(), (a, s, r, f) => needsReview(a, s, r, f, true))
    )
  })

  it('batch counts every item', () => {
    fc.assert(
      fc.property(fc.array(fc.record({ amount: fc.double({ min: 0, max: 20000, noNaN: true }) }), { maxLength: 30 }), fc.boolean(), (items, strict) =>
        scoreBatch(items, strict)['items'] === items.length
      )
    )
  })
})
