import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

const normalizeBase = (raw) => {
  if (!raw) return '/'
  const trimmed = raw.trim().replace(/^\/+|\/+$/g, '')
  return trimmed.length === 0 ? '/' : `/${trimmed}`
}

export default defineConfig({
  site: process.env.ASTRO_SITE || 'https://nikdelvin.github.io',
  base: normalizeBase(process.env.ASTRO_BASE),
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()]
  },
  prefetch: {
    prefetchAll: true
  },
  devToolbar: {
    enabled: false
  }
})
