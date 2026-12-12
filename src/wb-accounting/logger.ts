/** Tiny logger used by the accounting fixture. */
export const logger = {
  info: (...args: unknown[]): void => {
    console.log('[info]', ...args)
  },
  warn: (...args: unknown[]): void => {
    console.warn('[warn]', ...args)
  },
}
