import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      // @/ maps to src/ — use in imports as: import Foo from '@/components/Foo'
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    port: 5173,
    proxy: {
      // All /api/v1/* requests are forwarded to the FastAPI backend.
      // This makes the httpOnly refresh cookie appear same-origin to the browser.
      '/api/v1': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },

  // Vitest configuration (merged here to avoid a separate vitest.config.ts)
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Don't fail when there are no test files yet (early sprint tasks have no tests)
    passWithNoTests: true,
  },
})
