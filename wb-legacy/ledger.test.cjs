'use strict'

const assert = require('node:assert')
const { balance, classify, monthlyInterest } = require('./lib/ledger.cjs')

describe('legacy ledger', () => {
  it('balances numeric entries', () => {
    assert.strictEqual(balance([1.005, 2, 'x', NaN]), 3.01)
  })
  it('classifies amounts', () => {
    assert.strictEqual(classify(5), 'credit')
    assert.strictEqual(classify(0), 'zero')
    assert.strictEqual(classify(-5), 'debit')
  })
  it('computes interest', () => {
    assert.ok(monthlyInterest(1000, 12, 12) > 120)
    assert.strictEqual(monthlyInterest(1000, 12, 0), 0)
  })
})
