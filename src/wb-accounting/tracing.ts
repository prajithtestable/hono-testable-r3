import { trace } from '@opentelemetry/api'

const tracer = trace.getTracer('wb-accounting')

/** Posts a batch of ledger entries inside a span (so the test suite emits spans). */
export function postLedgerBatch(entries: number[]): number {
  return tracer.startActiveSpan('ledger.post-batch', (span) => {
    let total = 0
    for (const e of entries) {
      total += tracer.startActiveSpan('ledger.post-entry', (child) => {
        child.setAttribute('ledger.amount', e)
        child.end()
        return e
      })
    }
    span.setAttribute('ledger.entries', entries.length)
    span.end()
    return total
  })
}

/** Reconciles two totals inside a span. */
export function reconcile(expected: number, actual: number): boolean {
  return tracer.startActiveSpan('ledger.reconcile', (span) => {
    const ok = Math.abs(expected - actual) < 0.01
    span.setAttribute('ledger.ok', ok)
    span.end()
    return ok
  })
}
