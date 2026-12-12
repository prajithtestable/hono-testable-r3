'use strict'

/** CommonJS ledger kept for the old batch jobs (tested with mocha + nyc). */
function balance(entries) {
  let total = 0
  for (const e of entries) {
    if (typeof e !== 'number' || Number.isNaN(e)) {
      continue
    }
    total += e
  }
  return Math.round(total * 100) / 100
}

function classify(amount, overdraftLimit) {
  if (amount > 0) {
    return 'credit'
  }
  if (amount === 0) {
    return 'zero'
  }
  if (overdraftLimit !== undefined && amount < -overdraftLimit) {
    return 'over-limit'
  }
  return 'debit'
}

function monthlyInterest(principal, ratePct, months) {
  if (months <= 0) {
    return 0
  }
  let value = principal
  for (let m = 0; m < months; m++) {
    value = value * (1 + ratePct / 1200)
  }
  return Math.round((value - principal) * 100) / 100
}

module.exports = { balance, classify, monthlyInterest }
