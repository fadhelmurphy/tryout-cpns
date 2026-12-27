import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/tryout-cpns/',
  plugins: [
    tailwindcss(),
    tanstackStart({ prerender: { enabled: true, crawlLinks: true, failOnError: true }, pages: [{ path: '/' }, { path: '/paket' }, { path: '/progres' }] }),
    react(),
  ],
})
