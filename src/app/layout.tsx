import type { Metadata } from 'next'
import { BrandBootSplash } from '@/components/BrandBootSplash'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'GoVibe — Urban Crossbodies & Pouches, Dhaka',
    template: '%s · GoVibe',
  },
  description:
    "GoVibe — Dhaka's go-to for compact urban crossbodies. Hardshell pouches, textured bags, camera carries & everyday slings.",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  verification: {
    other: {
      'facebook-domain-verification': 'tmfj10x5y6sfrcthggh8nflnvfimlp',
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="boot">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..800;1,9..40,400..700&family=Syne:wght@400..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* Race bars start in CSS on first paint — no JS delay. */}
        <div className="boot-racers" aria-hidden>
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        {/* Clears html.boot on every route (admin + store). */}
        <BrandBootSplash />
        {children}
      </body>
    </html>
  )
}
