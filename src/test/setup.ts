/// <reference types="vitest/globals" />

// Extends Vitest's expect with jest-dom matchers:
// toBeInTheDocument(), toHaveTextContent(), toBeVisible(), etc.
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Suppress React Router v6 → v7 future-flag migration warnings in test output.
// These are informational and not relevant to our tests.
const originalWarn = console.warn.bind(console)
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && args[0].includes('React Router Future Flag Warning')) return
  originalWarn(...args)
}

// jsdom doesn't implement URL.createObjectURL/revokeObjectURL — stub them globally.
URL.createObjectURL = vi.fn().mockReturnValue('blob:mock')
URL.revokeObjectURL = vi.fn()

// jsdom doesn't implement IntersectionObserver — stub it globally.
;(globalThis as unknown as Record<string, unknown>).IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// jsdom doesn't implement the Clipboard API — stub it globally.
Object.defineProperty(navigator, 'clipboard', {
  value: { writeText: vi.fn().mockResolvedValue(undefined) },
  configurable: true,
  writable: true,
})
