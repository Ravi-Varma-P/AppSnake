import { defineConfig } from 'vitest/config'

export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'controls.html'] }, modulePreload: { polyfill: false } },
  server: { port: 5173 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
})
