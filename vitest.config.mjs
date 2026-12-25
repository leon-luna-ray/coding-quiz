import { defineConfig } from 'vitest/config'

// Kept apart from vite.config.mjs so tests don't start the Cloudflare plugin
export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
  },
})
