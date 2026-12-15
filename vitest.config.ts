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
    globals: true,
  },
})
