import { useState } from 'react'

const _SENSITIVE_KEY_FRAGMENTS = ['token', 'jwt', 'auth', 'password', 'secret', 'credential']

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  if (import.meta.env.DEV) {
    const lower = key.toLowerCase()
    if (_SENSITIVE_KEY_FRAGMENTS.some((f) => lower.includes(f))) {
      console.error(
        `[Security] useLocalStorage called with potentially sensitive key "${key}". ` +
          'Auth tokens must live in the in-memory Zustand store (authStore.ts), not localStorage.',
      )
    }
  }
  const [state, setState] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T) => {
    setState(value)
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // ignore storage errors
    }
  }

  return [state, setValue]
}
