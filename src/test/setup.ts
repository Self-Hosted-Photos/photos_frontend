// Extends Vitest's expect with jest-dom matchers:
// toBeInTheDocument(), toHaveTextContent(), toBeVisible(), etc.
import '@testing-library/jest-dom'

// Suppress React Router v6 → v7 future-flag migration warnings in test output.
// These are informational and not relevant to our tests.
const originalWarn = console.warn.bind(console)
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && args[0].includes('React Router Future Flag Warning')) return
  originalWarn(...args)
}
