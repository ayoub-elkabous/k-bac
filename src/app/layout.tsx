import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import Navbar from '@/components/shared/Navbar'
import './globals.css'

/* ─── Metadata ─────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: {
    default: 'K-Bac.ma — Plateforme Bac Maroc',
    template: '%s | K-Bac.ma',
  },
  description:
    'Prépare ton Bac avec des cours vidéo, des quiz interactifs, et un système de progression gamifié. Conçu pour les lycéens marocains.',
  keywords: ['bac maroc', 'cours terminale', 'révision bac', 'lycée maroc', 'k-bac'],
  authors: [{ name: 'K-Bac.ma' }],
  creator: 'K-Bac.ma',
  metadataBase: new URL('https://k-bac.ma'),
  openGraph: {
    type: 'website',
    locale: 'fr_MA',
    url: 'https://k-bac.ma',
    title: 'K-Bac.ma — Plateforme Bac Maroc',
    description: 'Prépare ton Bac avec des cours vidéo, quiz et gamification.',
    siteName: 'K-Bac.ma',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'K-Bac.ma',
    description: 'Prépare ton Bac avec des cours vidéo, quiz et gamification.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2D6A4F',
}

/* ─── Root Layout ───────────────────────────────────────────── */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="fr"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </head>
      <body>
        {/* تصحيح وسم الرابط هنا */}
        <a
          href="#main-content"
          className="sr-only"
          style={{
            position: 'fixed',
            top: 8,
            left: 8,
            zIndex: 9999,
            padding: '0.5rem 1rem',
            background: 'var(--forest-base)',
            color: '#fff',
            borderRadius: '10px',
            fontWeight: 500,
          }}
        >
          Aller au contenu principal
        </a>

        <Navbar />

        <div className="page-wrapper">
          <main id="main-content" className="main-content animate-fade-in">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}