/// <reference types="vite/client" />
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import css from '../styles.css?url'

const base = import.meta.env.BASE_URL

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Tryout CAT SKD CPNS Harian' },
      { name: 'description', content: 'Latihan CAT SKD CPNS setiap hari: TWK, TIU, TKP lengkap dengan pembahasan rinci dan progres belajar.' },
      { name: 'theme-color', content: '#4ade80' },
    ],
    links: [
      { rel: 'stylesheet', href: css },
      { rel: 'icon', href: `${base}icon.svg`, type: 'image/svg+xml' },
      { rel: 'manifest', href: `${base}manifest.webmanifest` },
    ],
  }),
  component: Root,
})

function Root() {
  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register(`${base}sw.js`).catch(() => {})
  }, [])
  return (
    <html lang="id">
      <head><HeadContent /></head>
      <body>
        <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
            <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-extrabold"><img src={`${base}icon.svg`} alt="" width="32" height="32" />Tryout SKD</Link>
            <nav aria-label="Utama" className="flex gap-1">
              <Link to="/" className="btn !border-transparent !bg-transparent" activeProps={{ className: '!bg-tint text-brand-ink' }}>Beranda</Link>
              <Link to="/progres" className="btn !border-transparent !bg-transparent" activeProps={{ className: '!bg-tint text-brand-ink' }}>Progres</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-16"><Outlet /></main>
        <Scripts />
      </body>
    </html>
  )
}
