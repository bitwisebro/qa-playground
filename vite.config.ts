import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * The site is published as a GitHub Pages project site, so every asset has to
 * resolve under /qa-playground/. `base` is applied in dev and preview too, which
 * keeps local URLs identical to production and prevents path bugs from hiding
 * until deploy.
 */
export default defineConfig({
  base: '/qa-playground/',
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
})
