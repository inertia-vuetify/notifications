import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/support/setup.ts'],
    // Inlined so Vite resolves one copy of each, and with it one toast store and one inbox store
    server: { deps: { inline: ['vuetify', /@inertiajs\//, /@inertiaui\//] } },
    environment: 'jsdom',
    // The first test of app.test.ts loads every module itself, which takes seconds on a busy machine
    testTimeout: 20_000,
    globals: true,
  },
})
