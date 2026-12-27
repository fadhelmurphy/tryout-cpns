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
      { name: 'theme-color', content: '#b80f55' },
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
        <div className="timing" aria-hidden="true" />
        <header className="mx-auto flex max-w-3xl items-center justify-between p-4">
          <Link to="/" className="flex min-h-11 items-center font-display text-xl font-extrabold">Tryout SKD</Link>
          <nav aria-label="Utama" className="flex gap-2">
            <Link to="/" className="btn btn-quiet">Bank Soal</Link>
            <Link to="/progres" className="btn btn-quiet">Progres</Link>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-4 pt-4 pb-16"><Outlet /></main>
        <Scripts />
      </body>
    </html>
  )
}
