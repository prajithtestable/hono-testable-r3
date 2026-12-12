import { describe, expect, it } from 'vitest'
import { fee, formatReportRows, needsReview, scoreBatch, settleAll, tier } from './collections-rules'

describe('collections rules', () => {
  it('review rules', () => {
    expect(needsReview(1, 800, 'GB', false, true)).toBe(true)
    expect(needsReview(2000, 550, 'GB', false, false)).toBe(true)
    expect(needsReview(2000 - 1, 550, 'GB', false, false)).toBe(false)
    expect(needsReview(2000, 800, 'GB', true, false)).toBe(true)
    expect(needsReview(10, 800, 'CA', true, false)).toBe(false)
  })

  it('tiers', () => {
    expect(tier(1, 800, 0, true)).toBe('platinum')
    expect(tier(60000, 100, 0, false)).toBe('gold')
    expect(tier(100, 100, 3, false)).toBe('silver')
    expect(tier(100, 100, 1, false)).toBe('standard')
  })

  it('fees', () => {
    expect(fee(500, 'US', false, true)).toBe(0)
    expect(fee(1000, 'GB', true, false)).toBeGreaterThan(0)
    expect(fee(10, 'DE', false, false)).toBeGreaterThanOrEqual(1)
  })

  it('batch', async () => {
    const items: Array<Record<string, unknown>> = []
    for (let k = 0; k < 4; k++) {
      items.push({ amount: 2000 * (k + 1.5), name: 'collections item ' + k })
    }
    const score = scoreBatch(items, true)
    expect(score['items']).toBe(4)
    expect(score['flagged']).toBeGreaterThanOrEqual(0)
    expect(formatReportRows(items, 'USD').length).toBe(5)
    expect((await settleAll([1.234, 2.345])).length).toBe(2)
  })
})
