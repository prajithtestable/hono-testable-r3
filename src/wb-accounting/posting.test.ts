import { describe, expect, it } from 'vitest'
import { postEntries } from './posting'

describe('posting and settlement', () => {
  it('posts entries with the pending total', () => {
    expect(postEntries([10, -5, 20])).toBe(25 + 1245)
  })
})
